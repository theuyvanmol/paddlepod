"""A small stand-in for Supabase, for tests only.
Auth endpoints keep users in memory; every database request runs on a real local Postgres
as the 'anon' or 'authenticated' role, so the row level security rules are the ones being tested.
Usage: python3 tests/mock_supabase.py 8766 pp_live   (database must have stub + migration + seed loaded)
"""
import json, subprocess, sys, uuid, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
DBN = sys.argv[2] if len(sys.argv) > 2 else 'pp_live'
PSQL = ['psql', '-h', '/tmp/pg', '-p', '5433', '-U', 'postgres', '-d', DBN, '-qAt', '-v', 'ON_ERROR_STOP=1']
USERS = {}      # email -> {id, password}
TOKENS = {}     # token -> user id
EMAILS = []     # calls to the send-email function
q = lambda s: "'" + str(s).replace("'", "''") + "'"

def sql(stmt, uid=None, role=None):
    role = role or ('authenticated' if uid else 'anon')
    pre = "begin; set local role %s; set local request.jwt.claim.sub = %s;\n" % (role, q(uid or ''))
    p = subprocess.run(PSQL + ['-c', pre + stmt + ';\ncommit;'], capture_output=True, text=True)
    if p.returncode:
        m = re.search(r'ERROR:\s+(.*)', p.stderr)
        raise DBErr(m.group(1) if m else p.stderr)
    return p.stdout.strip()

class DBErr(Exception):
    pass

OPS = {'eq': '=', 'neq': '<>', 'gte': '>=', 'lte': '<=', 'gt': '>', 'lt': '<'}
def where(qs):
    out = []
    for k, vs in qs.items():
        if k in ('select', 'order', 'limit', 'on_conflict'):
            continue
        op, _, val = vs[0].partition('.')
        out.append('%s %s %s' % (k, OPS[op], q(val)))
    return (' where ' + ' and '.join(out)) if out else ''

class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'apikey, authorization, content-type, prefer, x-client-info')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS')
    def send(self, code, body=None):
        data = b'' if body is None else (body if isinstance(body, bytes) else json.dumps(body).encode())
        self.send_response(code); self.cors()
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(data))); self.end_headers()
        self.wfile.write(data)
    def do_OPTIONS(self):
        self.send(204)
    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        return json.loads(self.rfile.read(n) or b'null') if n else None
    def uid(self):
        a = self.headers.get('Authorization', '')
        t = a[7:] if a.startswith('Bearer ') else ''
        return TOKENS.get(t)
    def session(self, uid, email):
        t = 'tok-' + uuid.uuid4().hex; TOKENS[t] = uid
        return {'access_token': t, 'refresh_token': 'ref-' + t, 'expires_in': 3600, 'token_type': 'bearer', 'user': {'id': uid, 'email': email}}

    def route(self, method):
        u = urlparse(self.path); qs = parse_qs(u.query); p = u.path
        if self.headers.get('apikey') != 'test-key':
            return self.send(401, {'message': 'No API key found in request'})
        try:
            if p == '/auth/v1/signup':
                b = self.body(); e = b['email'].lower()
                if e in USERS: return self.send(422, {'msg': 'User already registered'})
                uid = str(uuid.uuid4()); USERS[e] = {'id': uid, 'password': b['password']}
                sql("insert into auth.users (id, email, raw_user_meta_data) values (%s, %s, %s)" % (q(uid), q(e), q(json.dumps(b.get('data') or {}))), role='postgres')
                return self.send(200, self.session(uid, e))
            if p == '/auth/v1/token':
                b = self.body()
                if qs.get('grant_type') == ['refresh_token']:
                    t = b['refresh_token'][4:]
                    if t not in TOKENS: return self.send(400, {'error_description': 'Invalid Refresh Token'})
                    uid = TOKENS[t]; return self.send(200, self.session(uid, ''))
                e = b['email'].lower(); x = USERS.get(e)
                if not x or x['password'] != b['password']: return self.send(400, {'error_description': 'Invalid login credentials'})
                return self.send(200, self.session(x['id'], e))
            if p == '/auth/v1/user':
                uid = self.uid()
                if not uid: return self.send(401, {'msg': 'invalid JWT'})
                if method == 'PUT':
                    for e, x in USERS.items():
                        if x['id'] == uid: x['password'] = self.body()['password']
                email = next((e for e, x in USERS.items() if x['id'] == uid), '')
                return self.send(200, {'id': uid, 'email': email})
            if p in ('/auth/v1/logout', '/auth/v1/recover', '/auth/v1/otp'):
                return self.send(204 if p.endswith('logout') else 200, None if p.endswith('logout') else {})
            if p.startswith('/functions/v1/'):
                EMAILS.append(self.body()); return self.send(200, {'ok': True})
            if p == '/test/emails':
                return self.send(200, EMAILS)
            if p == '/test/sql':   # tests only: run SQL as the database owner
                return self.send(200, {'out': sql(self.body()['sql'], role='postgres')})
            m = re.match(r'/rest/v1/rpc/(\w+)$', p)
            if m:
                args = self.body() or {}
                fn = m.group(1)
                if fn == 'session_taken':
                    arr = 'array[' + ','.join(q(k) for k in args['keys']) + ']::text[]' if args['keys'] else "'{}'::text[]"
                    out = sql("select coalesce(json_agg(t),'[]') from session_taken(%s) t" % arr, self.uid())
                elif fn == 'create_booking':
                    out = sql("select create_booking(%s::jsonb)" % q(json.dumps(args['p'])), self.uid())
                elif fn == 'cancel_booking':
                    out = sql("select to_json(cancel_booking(%s))" % q(args['booking_ref']), self.uid())
                else:
                    return self.send(404, {'message': 'unknown function'})
                return self.send(200, json.loads(out))
            m = re.match(r'/rest/v1/(\w+)$', p)
            if m:
                t = m.group(1); uid = self.uid()
                if method == 'GET':
                    order = ''
                    if 'order' in qs:
                        order = ' order by ' + ', '.join(c.replace('.desc', ' desc').replace('.asc', '') for c in qs['order'][0].split(','))
                    lim = ' limit %d' % int(qs['limit'][0]) if 'limit' in qs else ''
                    out = sql("select coalesce(json_agg(x),'[]') from (select * from %s%s%s%s) x" % (t, where(qs), order, lim), uid)
                    return self.send(200, json.loads(out))
                if method == 'POST':
                    rows = self.body(); rows = rows if isinstance(rows, list) else [rows]
                    minimal = 'return=minimal' in (self.headers.get('Prefer') or '')
                    # name the columns so that missing ones get their defaults
                    cols = sorted({k for r in rows for k in r})
                    ins = "insert into %s (%s) select %s from json_populate_recordset(null::%s, %s)" % (t, ','.join(cols), ','.join(cols), t, q(json.dumps(rows)))
                    if minimal:
                        sql(ins, uid); return self.send(201, None)
                    out = sql("with i as (%s returning *) select coalesce(json_agg(i),'[]') from i" % ins, uid)
                    return self.send(201, json.loads(out))
                if method == 'PATCH':
                    b = self.body()
                    sets = ', '.join('%s = %s' % (k, 'null' if v is None else q(v if not isinstance(v, (dict, list)) else json.dumps(v))) for k, v in b.items())
                    out = sql("with u as (update %s set %s%s returning *) select coalesce(json_agg(u),'[]') from u" % (t, sets, where(qs)), uid)
                    return self.send(200, json.loads(out))
            return self.send(404, {'message': 'not found'})
        except DBErr as e:
            msg = str(e)
            return self.send(403 if 'permission denied' in msg or 'row-level security' in msg else 400, {'message': msg})

    def do_GET(self): self.route('GET')
    def do_POST(self): self.route('POST')
    def do_PATCH(self): self.route('PATCH')
    def do_PUT(self): self.route('PUT')
    def do_DELETE(self): self.route('DELETE')

if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
