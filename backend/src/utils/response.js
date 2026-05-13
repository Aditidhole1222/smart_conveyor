export const ok = (res, data, message) =>
  res.json({ success: true, data, message });

export const created = (res, data, message) =>
  res.status(201).json({ success: true, data, message });

export const noContent = (res) =>
  res.status(204).send();

export const badRequest = (res, error) =>
  res.status(400).json({ success: false, error });

export const unauthorized = (res, error = 'Unauthorized') =>
  res.status(401).json({ success: false, error });

export const forbidden = (res, error = 'Forbidden') =>
  res.status(403).json({ success: false, error });

export const notFound = (res, error = 'Not found') =>
  res.status(404).json({ success: false, error });

export const serverError = (res, error = 'Internal server error') =>
  res.status(500).json({ success: false, error });

export const paginated = (res, data, page, limit, total) =>
  res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
