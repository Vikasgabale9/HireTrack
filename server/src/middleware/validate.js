export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid input.'
      });
    }
    req.validated = req.validated || {};
    req.validated[source] = parsed.data;
    next();
  };
}
