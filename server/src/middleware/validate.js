import { AppError } from '../utils/errors.js';

function zodIssuesToFields(issues) {
  const fields = {};
  for (const issue of issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

export function validate({ body, query, params } = {}) {
  return (req, _res, next) => {
    const fields = {};

    if (params) {
      const result = params.safeParse(req.params);
      if (!result.success) {
        Object.assign(fields, zodIssuesToFields(result.error.issues));
      } else {
        req.params = result.data;
      }
    }

    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) {
        Object.assign(fields, zodIssuesToFields(result.error.issues));
      } else {
        req.query = result.data;
      }
    }

    if (body) {
      const result = body.safeParse(req.body);
      if (!result.success) {
        Object.assign(fields, zodIssuesToFields(result.error.issues));
      } else {
        req.body = result.data;
      }
    }

    if (Object.keys(fields).length > 0) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Validation failed', fields));
    }

    return next();
  };
}
