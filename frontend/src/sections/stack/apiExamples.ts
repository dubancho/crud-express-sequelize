export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Request and response samples. The one-line summary of each lives in the dictionaries (same order). */
export interface Endpoint {
  op: 'C' | 'R' | 'U' | 'D' | 'Auth';
  method: Method;
  path: string;
  access: 'public' | 'admin';
  request: string;
  status: string;
  response: string;
  /** Public GETs can be sent live from the page. */
  live?: string;
}

const BASE = 'localhost:4000/api';

/** Placeholder swapped for the translated "(empty body)" text. */
export const EMPTY_BODY = '__empty__';

export const ENDPOINTS: Endpoint[] = [
  {
    op: 'Auth',
    method: 'POST',
    path: '/auth/login',
    access: 'public',
    request: `curl -X POST ${BASE}/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@prisma.studio","password":"…"}'`,
    status: '200 OK',
    response: `{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs…",
    "tokenType": "Bearer",
    "expiresIn": "2h"
  }
}`,
  },
  {
    op: 'R',
    method: 'GET',
    path: '/programs',
    access: 'public',
    request: `curl "${BASE}/programs?page=1&limit=2"`,
    status: '200 OK',
    response: `{
  "data": [
    { "id": 1, "number": "01", "title": "Project Storyboard.", … },
    { "id": 2, "number": "02", "title": "Smart Critiques.", … }
  ],
  "meta": { "page": 1, "limit": 2, "total": 3, "totalPages": 2 }
}`,
    live: '/programs?page=1&limit=2',
  },
  {
    op: 'R',
    method: 'GET',
    path: '/programs/:id',
    access: 'public',
    request: `curl ${BASE}/programs/1`,
    status: '200 OK · 404 Not Found',
    response: `{ "data": { "id": 1, "number": "01", "title": "Project Storyboard.",
            "items": ["Shot-by-shot boards…", …], "linkUrl": null } }

{ "error": { "status": 404, "message": "Program 9 not found" } }`,
    live: '/programs/1',
  },
  {
    op: 'C',
    method: 'POST',
    path: '/programs',
    access: 'admin',
    request: `curl -X POST ${BASE}/programs \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"number":"04","title":"Color Lab.",
       "iconUrl":"https://…/icon.png",
       "items":["Shared LUT library"]}'`,
    status: '201 Created · Location: /api/programs/4',
    response: `{ "data": { "id": 4, "number": "04", "title": "Color Lab.",
            "items": ["Shared LUT library"], "linkUrl": null,
            "createdAt": "2026-12-13T21:30:02.120Z", … } }`,
  },
  {
    op: 'U',
    method: 'PUT',
    path: '/programs/:id',
    access: 'admin',
    request: `curl -X PUT ${BASE}/programs/4 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"number":"04","title":"Color Studio.",
       "iconUrl":"https://…/icon.png",
       "items":["Shared LUT library"],"linkUrl":null}'`,
    status: '200 OK',
    response: `{ "data": { "id": 4, "title": "Color Studio.", … } }`,
  },
  {
    op: 'U',
    method: 'PATCH',
    path: '/programs/:id',
    access: 'admin',
    request: `curl -X PATCH ${BASE}/programs/4 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Grading Room."}'`,
    status: '200 OK',
    response: `{ "data": { "id": 4, "number": "04", "title": "Grading Room.", … } }`,
  },
  {
    op: 'D',
    method: 'DELETE',
    path: '/programs/:id',
    access: 'admin',
    request: `curl -X DELETE ${BASE}/programs/4 \\
  -H "Authorization: Bearer $TOKEN"`,
    status: '204 No Content',
    response: EMPTY_BODY,
  },
  {
    op: 'C',
    method: 'POST',
    path: '/inquiries',
    access: 'public',
    request: `curl -X POST ${BASE}/inquiries \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Ana Restrepo","email":"ana@example.com",
       "discipline":"filmmaker",
       "message":"I would love to join the next workshop."}'`,
    status: '201 Created',
    response: `{
  "data": { "id": 7, "status": "new", "createdAt": "…" },
  "message": "Thanks! Your inquiry has been received."
}`,
  },
  {
    op: 'R',
    method: 'GET',
    path: '/inquiries?status=new',
    access: 'admin',
    request: `curl "${BASE}/inquiries?status=new&page=1" \\
  -H "Authorization: Bearer $TOKEN"`,
    status: '200 OK',
    response: `{
  "data": [{ "id": 7, "name": "Ana Restrepo", "status": "new", … }],
  "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}`,
  },
  {
    op: 'U',
    method: 'PATCH',
    path: '/inquiries/:id',
    access: 'admin',
    request: `curl -X PATCH ${BASE}/inquiries/7 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status":"accepted"}'`,
    status: '200 OK',
    response: `{ "data": { "id": 7, "status": "accepted",
            "updatedAt": "2026-12-13T21:41:10.004Z", … } }`,
  },
  {
    op: 'D',
    method: 'DELETE',
    path: '/inquiries/:id',
    access: 'admin',
    request: `curl -X DELETE ${BASE}/inquiries/7 \\
  -H "Authorization: Bearer $TOKEN"`,
    status: '204 No Content',
    response: EMPTY_BODY,
  },
];

export const ERROR_EXAMPLE = `HTTP/1.1 400 Bad Request
{
  "error": {
    "status": 400,
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Enter a valid email address" }
    ]
  }
}`;
