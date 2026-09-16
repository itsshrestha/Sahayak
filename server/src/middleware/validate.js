export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issue = result.error.issues?.[0];
      const error = new Error(issue?.message || 'Validation failed');
      error.name = 'ZodError';
      error.issues = result.error.issues;
      return next(error);
    }
    req.validated = result.data;
    return next();
  };
}
