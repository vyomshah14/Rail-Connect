const test = require("node:test");
const assert = require("node:assert");
const validateRequiredFields = require("../server/middleware/validate");
const roleMiddleware = require("../server/middleware/roleMiddleware");
const authMiddleware = require("../server/middleware/authMiddleware");
const jwt = require("jsonwebtoken");

test("validateRequiredFields: accepts valid fields", () => {
    const middleware = validateRequiredFields(["name", "email"]);
    let nextCalled = false;
    const req = { body: { name: "John Doe", email: "john@example.com" } };
    const res = {};
    const next = () => { nextCalled = true; };

    middleware(req, res, next);
    assert.strictEqual(nextCalled, true);
});

test("validateRequiredFields: rejects missing or empty string fields", () => {
    const middleware = validateRequiredFields(["name", "email", "password"]);
    let statusCode = null;
    let jsonResponse = null;

    const req = { body: { name: "John", email: "   " } };
    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json(data) {
            jsonResponse = data;
            return this;
        }
    };
    const next = () => {};

    middleware(req, res, next);
    assert.strictEqual(statusCode, 400);
    assert.deepStrictEqual(jsonResponse.fields, ["email", "password"]);
});

test("validateRequiredFields: handles missing body gracefully", () => {
    const middleware = validateRequiredFields(["name"]);
    let statusCode = null;
    const req = {};
    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json() {
            return this;
        }
    };
    const next = () => {};

    middleware(req, res, next);
    assert.strictEqual(statusCode, 400);
});

test("roleMiddleware: allows permitted roles", () => {
    const middleware = roleMiddleware("admin", "staff");
    let nextCalled = false;
    const req = { user: { role: "admin" } };
    const res = {};
    const next = () => { nextCalled = true; };

    middleware(req, res, next);
    assert.strictEqual(nextCalled, true);
});

test("roleMiddleware: denies unpermitted roles with 403", () => {
    const middleware = roleMiddleware("admin");
    let statusCode = null;
    const req = { user: { role: "passenger" } };
    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json() {
            return this;
        }
    };
    const next = () => {};

    middleware(req, res, next);
    assert.strictEqual(statusCode, 403);
});

test("roleMiddleware: denies unauthenticated requests with 401", () => {
    const middleware = roleMiddleware("admin");
    let statusCode = null;
    const req = {};
    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json() {
            return this;
        }
    };
    const next = () => {};

    middleware(req, res, next);
    assert.strictEqual(statusCode, 401);
});

test("authMiddleware: denies request with missing auth header", () => {
    let statusCode = null;
    const req = { headers: {} };
    const res = {
        status(code) {
            statusCode = code;
            return this;
        },
        json() {
            return this;
        }
    };
    const next = () => {};

    authMiddleware(req, res, next);
    assert.strictEqual(statusCode, 401);
});

test("authMiddleware: decodes valid bearer token using default secret fallback", () => {
    const secret = "railconnectsecret";
    const token = jwt.sign({ userId: "12345", role: "passenger" }, secret, { expiresIn: "1h" });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {};
    let nextCalled = false;
    const next = () => { nextCalled = true; };

    authMiddleware(req, res, next);
    assert.strictEqual(nextCalled, true);
    assert.strictEqual(req.user.userId, "12345");
    assert.strictEqual(req.user.role, "passenger");
});
