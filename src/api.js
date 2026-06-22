const isDev = import.meta.env?.DEV || false;
const resourceName = !isDev && typeof GetParentResourceName == 'function' ? GetParentResourceName() : '-sus-'; // eslint-disable-line

let _dev;

export default async function api(path, data = null) {
  if (isDev) {
    if (!_dev) _dev = (await import('@/_dev.js'));
    return await _dev.default(path, data);
  }

  const req = await fetch(`https://${resourceName}/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(data || {})
  });

  return await req.json();
}


export async function apiKV(path, data = null) {
  if (isDev) {
    if (!_dev) _dev = (await import('@/_dev.js'));
    return await _dev.kv(path, data);
  }

  const req = await fetch(`https://broken_kv/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(data || {})
  });

  return await req.json();
}