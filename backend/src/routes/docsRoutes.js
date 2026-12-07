import { Router } from 'express';
import { buildOpenApiSpec } from '../docs/openapi.js';

const SWAGGER_UI_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sumoyaki API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/api/v1/docs/openapi.json',
      dom_id: '#swagger-ui',
    });
  </script>
</body>
</html>
`;

export function createDocsRouter() {
  const router = Router();
  const spec = buildOpenApiSpec();

  router.get('/openapi.json', (_req, res) => {
    res.status(200).json(spec);
  });

  router.get('/', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(SWAGGER_UI_HTML);
  });

  return router;
}
