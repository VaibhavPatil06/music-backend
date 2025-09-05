export function validate(schema, location = 'body') {
  return async (req, res, next) => {
    try {
      const parsed = await schema.parseAsync(req[location]);
      req.validated = parsed;
      next();
    } catch (err) {
      return res.status(400).json({ error: 'validation_error', details: err.errors || err.message });
    }
  };
}
