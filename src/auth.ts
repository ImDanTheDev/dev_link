import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { db } from "./db";
import { zValidator } from "@hono/zod-validator";
import { sign } from "hono/jwt";
import { env } from "bun";
import { setCookie } from "hono/cookie";

const app = new OpenAPIHono();

const SignUpBodySchema = z.object({
    username: z.string().openapi({
        example: 'jimbob'
    }),
    email: z.email().openapi({
        example: 'jimbob@email.com'
    }),
    password: z.string().openapi({
        example: 'pizzapassword'
    })
});
const signUpRoute = createRoute({
    method: "post",
    path: "/signUp",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: SignUpBodySchema
                }
            }
        }
    },
    responses: {
        200: {
            description: "Success"
        }
    },
    middleware: zValidator('json', SignUpBodySchema)
})

app.openapi(signUpRoute, async (c) => {
    const body = c.req.valid('json');
    const passwordHash = await Bun.password.hash(body.password);

    const res = await db.query("INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)", [body.username, body.email, passwordHash]);
    if (res.rowCount !== 1) return c.text("Could not sign up.", 400);

    return c.newResponse("", 200)
})

const SignInBodySchema = z.object({
    username: z.string().openapi({
        example: 'jimbob'
    }),
    password: z.string().openapi({
        example: 'pizzapassword'
    })
});
const signInRoute = createRoute({
    method: "post",
    path: "/signIn",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: SignInBodySchema
                }
            }
        }
    },
    responses: {
        200: {
            description: "Success"
        }
    },
    middleware: zValidator('json', SignInBodySchema)
})

app.openapi(signInRoute, async (c) => {
    const body = c.req.valid('json');

    const res = await db.query("SELECT * FROM users WHERE username = $1", [body.username]);
    if (res.rowCount !== 1) return c.text("Could not sign in.", 400);
    const { id, username, email, password_hash: passwordHash, ...rest } = res.rows[0];
    const matches = await Bun.password.verify(body.password, passwordHash);

    if (!matches) return c.text("Invalid username or password.", 400);

    // Expires in one hour.
    const token = await sign({ username: username, email: email, exp: Math.floor(Date.now() / 1000) + 60 * 60 }, env.JWT_SECRET!)

    setCookie(c, "jwt_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Lax",
        maxAge: 3600,
        path: "/"
    });

    return c.text("Signed in.", 200);
})

export default app;