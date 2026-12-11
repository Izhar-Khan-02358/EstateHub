const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = process.env.JWT_SECRET || "unit_test_secret";

const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");
const { createRateLimiter } = require("../middleware/securityMiddleware");

function createMockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

test("authMiddleware rejects missing Authorization header with 401", () => {
    const req = { headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("authMiddleware rejects expired JWT with 401", () => {
    const expiredToken = jwt.sign(
        { userId: "user1", role: "buyer" },
        process.env.JWT_SECRET,
        { expiresIn: -5 }
    );
    const req = { headers: { authorization: `Bearer ${expiredToken}` } };
    const res = createMockRes();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("authMiddleware attaches decoded user for valid JWT", () => {
    const validToken = jwt.sign(
        { userId: "seller1", role: "seller" },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
    const req = { headers: { authorization: `Bearer ${validToken}` } };
    const res = createMockRes();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.userId, "seller1");
    assert.equal(req.user.role, "seller");
});

test("authorizeRoles blocks buyer from seller-only route with 403", () => {
    const req = { user: { userId: "buyer1", role: "buyer" } };
    const res = createMockRes();
    let nextCalled = false;

    authorizeRoles("seller")(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});

test("createRateLimiter blocks requests exceeding max threshold with 429", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
    const req = { ip: "127.0.0.1" };

    let passed = 0;
    for (let i = 0; i < 3; i += 1) {
        const res = createMockRes();
        limiter(req, res, () => {
            passed += 1;
        });
        if (i === 2) {
            assert.equal(res.statusCode, 429);
        }
    }

    assert.equal(passed, 2);
});
