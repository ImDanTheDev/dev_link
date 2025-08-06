import { env } from 'bun';
import { OpenAPIHono } from '@hono/zod-openapi';
import { swaggerUI } from '@hono/swagger-ui';
import auth from './auth';
import { jwt } from 'hono/jwt';

const app = new OpenAPIHono();

// OpenAPI/Swagger Routes
app.doc("/doc", {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'Dev Link API'
  }
})
app.get('/swagger', swaggerUI({ url: '/doc' }));

// Public Routes
app.get('/', (ctx) => {
  return ctx.text('Hello Hono!')
});

// Auth Routes
app.route("/auth", auth);

// Private Routes
app.use("*", jwt({ secret: env.JWT_SECRET!, cookie: "jwt_token" }))
// All routes declared after this are behind jwt auth.
app.get("/private", (ctx) => {
  return ctx.text("private");
})

export default {
  port: 3000,
  fetch: app.fetch
}

type Profile = {
  firstName: string;
  lastName: string;
  pfpUrl: string;
  bio: string;
  skills: string[];
  socials: string[];
}