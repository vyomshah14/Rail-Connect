const test = require("node:test");
const assert = require("node:assert");
const { parsePagination, escapeRegex } = require("../server/controllers/trainController");

test("parsePagination: defaults and clamps invalid or negative inputs", () => {
    assert.deepStrictEqual(parsePagination(), { pageNumber: 1, limitNumber: 10, skip: 0 });
    assert.deepStrictEqual(parsePagination("2", "20"), { pageNumber: 2, limitNumber: 20, skip: 20 });
    assert.deepStrictEqual(parsePagination("-3", "0"), { pageNumber: 1, limitNumber: 10, skip: 0 });
    assert.deepStrictEqual(parsePagination("abc", "500"), { pageNumber: 1, limitNumber: 100, skip: 0 });
});

test("escapeRegex: escapes special regex characters safely", () => {
    assert.strictEqual(escapeRegex("Rajdhani (123)"), "Rajdhani \\(123\\)");
    assert.strictEqual(escapeRegex("Express.*+?[test]"), "Express\\.\\*\\+\\?\\[test\\]");
});
