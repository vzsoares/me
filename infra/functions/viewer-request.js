// CloudFront Functions (cloudfront-js-2.0): maps clean URLs onto the static export.
// The runtime has no module system, so `handler` stays a top-level function.

// The runtime rejects `for...of` when it loads the file, which fails every request.
function querystring(qs) {
  const parts = [];
  Object.keys(qs).forEach((key) => {
    (qs[key].multiValue || [qs[key]]).forEach((item) => {
      parts.push(item.value === "" ? key : `${key}=${item.value}`);
    });
  });
  return parts.length ? `?${parts.join("&")}` : "";
}

function redirect(status, location) {
  return {
    statusCode: status,
    statusDescription: status === 301 ? "Moved Permanently" : "Found",
    headers: { location: { value: location }, "cache-control": { value: "max-age=3600" } },
  };
}

function handler(event) {
  const request = event.request;
  const uri = request.uri;

  // 302, not 301: the default language may change, and browsers cache 301s for good.
  if (uri === "/") return redirect(302, `/en/${querystring(request.querystring)}`);

  if (uri.endsWith("/")) {
    request.uri = `${uri}index.html`;
    return request;
  }

  const last = uri.substring(uri.lastIndexOf("/") + 1);
  if (!last.includes(".")) return redirect(301, `${uri}/${querystring(request.querystring)}`);
  return request;
}
