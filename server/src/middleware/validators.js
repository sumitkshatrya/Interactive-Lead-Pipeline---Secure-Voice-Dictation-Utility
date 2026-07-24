function requireFields(body, fields) {
  for (const f of fields) {
    const v = body?.[f];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) {
      const err = new Error(`Missing required field: ${f}`);
      err.statusCode = 400;
      throw err;
    }
  }
}

module.exports = { requireFields };

