// netlify/functions/planer/speicher.mjs
import crypto from "node:crypto";
import zlib from "node:zlib";

// node_modules/@netlify/runtime-utils/dist/main.js
var getString = (input) => typeof input === "string" ? input : JSON.stringify(input);
var base64Decode = globalThis.Buffer ? (input) => Buffer.from(input, "base64").toString() : (input) => atob(input);
var base64Encode = globalThis.Buffer ? (input) => Buffer.from(getString(input)).toString("base64") : (input) => btoa(getString(input));
var UNIT_TO_MS = { ms: 1, s: 1e3, m: 60 * 1e3, h: 60 * 60 * 1e3, d: 24 * 60 * 60 * 1e3 };
var getEnvironment = () => {
  const { Deno, Netlify, process } = globalThis;
  return Netlify?.env ?? Deno?.env ?? {
    delete: (key) => delete process?.env[key],
    get: (key) => process?.env[key],
    has: (key) => Boolean(process?.env[key]),
    set: (key, value) => {
      if (process?.env) {
        process.env[key] = value;
      }
    },
    toObject: () => process?.env ?? {}
  };
};

// node_modules/@netlify/otel/dist/main.js
var GET_TRACER = "__netlify__getTracer";
var getTracer = (name, version) => {
  return globalThis[GET_TRACER]?.(name, version);
};
function withActiveSpan(tracer, name, optionsOrFn, contextOrFn, fn) {
  const func = typeof contextOrFn === "function" ? contextOrFn : typeof optionsOrFn === "function" ? optionsOrFn : fn;
  if (!func) {
    throw new Error("function to execute with active span is missing");
  }
  if (!tracer) {
    return func();
  }
  return tracer.withActiveSpan(name, optionsOrFn, contextOrFn, func);
}

// node_modules/@netlify/blobs/dist/chunk-SQCJ2S3G.js
var getEnvironmentContext = () => {
  const context = globalThis.netlifyBlobsContext || getEnvironment().get("NETLIFY_BLOBS_CONTEXT");
  if (typeof context !== "string" || !context) {
    return {};
  }
  const data = base64Decode(context);
  try {
    return JSON.parse(data);
  } catch {
  }
  return {};
};
var MissingBlobsEnvironmentError = class extends Error {
  constructor(requiredProperties) {
    super(
      `The environment has not been configured to use Netlify Blobs. To use it manually, supply the following properties when creating a store: ${requiredProperties.join(
        ", "
      )}`
    );
    this.name = "MissingBlobsEnvironmentError";
  }
};
var BASE64_PREFIX = "b64;";
var METADATA_HEADER_INTERNAL = "x-amz-meta-user";
var METADATA_HEADER_EXTERNAL = "netlify-blobs-metadata";
var METADATA_MAX_SIZE = 2 * 1024;
var encodeMetadata = (metadata) => {
  if (!metadata) {
    return null;
  }
  const encodedObject = base64Encode(JSON.stringify(metadata));
  const payload = `b64;${encodedObject}`;
  if (METADATA_HEADER_EXTERNAL.length + payload.length > METADATA_MAX_SIZE) {
    throw new Error("Metadata object exceeds the maximum size");
  }
  return payload;
};
var decodeMetadata = (header) => {
  if (!header?.startsWith(BASE64_PREFIX)) {
    return {};
  }
  const encodedData = header.slice(BASE64_PREFIX.length);
  const decodedData = base64Decode(encodedData);
  const metadata = JSON.parse(decodedData);
  return metadata;
};
var getMetadataFromResponse = (response) => {
  if (!response.headers) {
    return {};
  }
  const value = response.headers.get(METADATA_HEADER_EXTERNAL) || response.headers.get(METADATA_HEADER_INTERNAL);
  try {
    return decodeMetadata(value);
  } catch {
    throw new Error(
      "An internal error occurred while trying to retrieve the metadata for an entry. Please try updating to the latest version of the Netlify Blobs client."
    );
  }
};
var NF_ERROR = "x-nf-error";
var NF_REQUEST_ID = "x-nf-request-id";
var DEPLOY_STORE_PREFIX = "deploy:";
var SITE_STORE_PREFIX = "site:";
var isDeniedWrite = (res, { method, storeName }) => (res.status === 401 || res.status === 403) && (method === "put" || method === "delete") && storeName !== void 0 && !storeName.startsWith(DEPLOY_STORE_PREFIX);
var blobsErrorMessage = (res, context, responseBody) => {
  let details = res.headers.get(NF_ERROR) || `${res.status} status code`;
  if (res.headers.has(NF_REQUEST_ID)) {
    details += `, ID: ${res.headers.get(NF_REQUEST_ID)}`;
  }
  if (isDeniedWrite(res, context)) {
    const storeName = context.storeName?.startsWith(SITE_STORE_PREFIX) ? context.storeName.slice(SITE_STORE_PREFIX.length) : context.storeName;
    const summary = `Netlify Blobs could not write to store '${storeName}' (${details}).`;
    if (context.edgeAccess) {
      return summary;
    }
    return `${summary} Builds and build plugins can only write to deploy-specific stores: use 'getDeployStore' instead of 'getStore', or pass a 'token' with write access to the store. If this code is not running in a build, check that the token and site ID are valid. See https://docs.netlify.com/build/data-and-storage/netlify-blobs/#deploy-specific-stores`;
  }
  let message = `Netlify Blobs has generated an internal error (${details})`;
  if (!res.headers.get(NF_ERROR) && responseBody) {
    message += `: ${responseBody}`;
  }
  return message;
};
var BlobsInternalError = class extends Error {
  constructor(res, context = {}, responseBody) {
    super(blobsErrorMessage(res, context, responseBody));
    this.name = "BlobsInternalError";
    this.status = res.status;
    this.responseBody = responseBody;
  }
};
var createBlobsInternalError = async (res, context = {}) => {
  const responseBody = await res.clone().text().catch(() => void 0);
  return new BlobsInternalError(res, context, responseBody);
};
var discardBody = async (res) => {
  await res.body?.cancel().catch(() => {
  });
};
var collectIterator = async (iterator) => {
  const result = [];
  for await (const item of iterator) {
    result.push(item);
  }
  return result;
};
function withSpan(span, name, fn) {
  if (span) return fn(span);
  return withActiveSpan(getTracer(), name, (span2) => {
    return fn(span2);
  });
}
var BlobsConsistencyError = class extends Error {
  constructor() {
    super(
      `Netlify Blobs has failed to perform a read using strong consistency because the environment has not been configured with a 'uncachedEdgeURL' property`
    );
    this.name = "BlobsConsistencyError";
  }
};
var REGION_AUTO = "auto";
var regions = {
  "us-east-1": true,
  "us-east-2": true,
  "eu-central-1": true,
  "ap-southeast-1": true,
  "ap-southeast-2": true
};
var isValidRegion = (input) => Object.keys(regions).includes(input);
var InvalidBlobsRegionError = class extends Error {
  constructor(region) {
    super(
      `${region} is not a supported Netlify Blobs region. Supported values are: ${Object.keys(regions).join(", ")}.`
    );
    this.name = "InvalidBlobsRegionError";
  }
};
var DEFAULT_RETRY_DELAY = getEnvironment().get("NODE_ENV") === "test" ? 1 : 5e3;
var MIN_RETRY_DELAY = 1e3;
var MAX_RETRY = 5;
var RATE_LIMIT_HEADER = "X-RateLimit-Reset";
var fetchAndRetry = async (fetch, url, options, attemptsLeft = MAX_RETRY, getRetryUrl) => {
  try {
    const res = await fetch(url, options);
    const isRetryable = res.status === 429 || res.status >= 500 || getRetryUrl !== void 0 && res.status === 403;
    if (attemptsLeft > 0 && isRetryable) {
      await discardBody(res);
      const delay = getDelay(res.headers.get(RATE_LIMIT_HEADER));
      await sleep(delay);
      const retryUrl = getRetryUrl ? await getRetryUrl() : url;
      return fetchAndRetry(fetch, retryUrl, options, attemptsLeft - 1, getRetryUrl);
    }
    return res;
  } catch (error) {
    if (attemptsLeft === 0) {
      throw error;
    }
    const delay = getDelay();
    await sleep(delay);
    const retryUrl = getRetryUrl ? await getRetryUrl() : url;
    return fetchAndRetry(fetch, retryUrl, options, attemptsLeft - 1, getRetryUrl);
  }
};
var getDelay = (rateLimitReset) => {
  if (!rateLimitReset) {
    return DEFAULT_RETRY_DELAY;
  }
  return Math.max(Number(rateLimitReset) * 1e3 - Date.now(), MIN_RETRY_DELAY);
};
var sleep = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});
var SIGNED_URL_ACCEPT_HEADER = "application/json;type=signed-url";
var Client = class {
  /**
   * Whether requests reach Blobs through the edge rather than the API. Only
   * runtime environments are given an edge URL.
   */
  get edgeAccess() {
    return this.edgeURL !== void 0;
  }
  constructor({ apiURL, consistency, edgeURL, fetch, region, siteID, token, uncachedEdgeURL }) {
    this.apiURL = apiURL;
    this.consistency = consistency ?? "eventual";
    this.edgeURL = edgeURL;
    this.fetch = fetch ?? globalThis.fetch;
    this.region = region;
    this.siteID = siteID;
    this.token = token;
    this.uncachedEdgeURL = uncachedEdgeURL;
    if (!this.fetch) {
      throw new Error(
        "Netlify Blobs could not find a `fetch` client in the global scope. You can either update your runtime to a version that includes `fetch` (like Node.js 18.0.0 or above), or you can supply your own implementation using the `fetch` property."
      );
    }
  }
  async getFinalRequest({
    consistency: opConsistency,
    key,
    metadata,
    method,
    parameters = {},
    storeName
  }) {
    const encodedMetadata = encodeMetadata(metadata);
    const consistency = opConsistency ?? this.consistency;
    let urlPath = `/${this.siteID}`;
    if (storeName) {
      urlPath += `/${storeName}`;
    }
    if (key) {
      urlPath += `/${key}`;
    }
    if (this.edgeURL) {
      if (consistency === "strong" && !this.uncachedEdgeURL) {
        throw new BlobsConsistencyError();
      }
      const headers = {
        authorization: `Bearer ${this.token}`
      };
      if (encodedMetadata) {
        headers[METADATA_HEADER_INTERNAL] = encodedMetadata;
      }
      if (this.region) {
        urlPath = `/region:${this.region}${urlPath}`;
      }
      const url2 = new URL(urlPath, consistency === "strong" ? this.uncachedEdgeURL : this.edgeURL);
      for (const key2 in parameters) {
        url2.searchParams.set(key2, parameters[key2]);
      }
      return {
        headers,
        url: url2.toString()
      };
    }
    const apiHeaders = { authorization: `Bearer ${this.token}` };
    const url = new URL(`/api/v1/blobs${urlPath}`, this.apiURL ?? "https://api.netlify.com");
    for (const key2 in parameters) {
      url.searchParams.set(key2, parameters[key2]);
    }
    if (this.region) {
      url.searchParams.set("region", this.region);
    }
    if (storeName === void 0 || key === void 0) {
      return {
        headers: apiHeaders,
        url: url.toString()
      };
    }
    if (encodedMetadata) {
      apiHeaders[METADATA_HEADER_EXTERNAL] = encodedMetadata;
    }
    if (method === "head" || method === "delete") {
      return {
        headers: apiHeaders,
        url: url.toString()
      };
    }
    const res = await this.fetch(url.toString(), {
      headers: { ...apiHeaders, accept: SIGNED_URL_ACCEPT_HEADER },
      method
    });
    if (res.status !== 200) {
      throw await createBlobsInternalError(res, { edgeAccess: this.edgeAccess, method, storeName });
    }
    const { url: signedURL } = await res.json();
    const userHeaders = encodedMetadata ? { [METADATA_HEADER_INTERNAL]: encodedMetadata } : void 0;
    return {
      headers: userHeaders,
      url: signedURL
    };
  }
  async makeRequest({
    body,
    conditions = {},
    consistency,
    headers: extraHeaders,
    key,
    metadata,
    method,
    parameters,
    storeName
  }) {
    const { headers: baseHeaders = {}, url } = await this.getFinalRequest({
      consistency,
      key,
      metadata,
      method,
      parameters,
      storeName
    });
    const headers = {
      ...baseHeaders,
      ...extraHeaders
    };
    if (method === "put") {
      headers["cache-control"] = "max-age=0, stale-while-revalidate=60";
    }
    if ("onlyIfMatch" in conditions && conditions.onlyIfMatch) {
      headers["if-match"] = conditions.onlyIfMatch;
    } else if ("onlyIfNew" in conditions && conditions.onlyIfNew) {
      headers["if-none-match"] = "*";
    }
    const options = {
      body,
      headers,
      method
    };
    if (body instanceof ReadableStream) {
      options.duplex = "half";
    }
    const usesSignedUrl = !this.edgeURL && key !== void 0 && storeName !== void 0 && method !== "head" && method !== "delete";
    let getRetryUrl;
    if (usesSignedUrl) {
      getRetryUrl = async () => {
        const finalRequest = await this.getFinalRequest({ consistency, key, metadata, method, parameters, storeName });
        return finalRequest.url;
      };
    }
    return fetchAndRetry(this.fetch, url, options, void 0, getRetryUrl);
  }
};
var getClientOptions = (options, contextOverride) => {
  const context = contextOverride ?? getEnvironmentContext();
  const siteID = context.siteID ?? options.siteID;
  const token = context.token ?? options.token;
  if (!siteID || !token) {
    throw new MissingBlobsEnvironmentError(["siteID", "token"]);
  }
  if (options.region !== void 0 && !isValidRegion(options.region)) {
    throw new InvalidBlobsRegionError(options.region);
  }
  const clientOptions = {
    apiURL: context.apiURL ?? options.apiURL,
    consistency: options.consistency,
    edgeURL: context.edgeURL ?? options.edgeURL,
    fetch: options.fetch,
    region: options.region,
    siteID,
    token,
    uncachedEdgeURL: context.uncachedEdgeURL ?? options.uncachedEdgeURL
  };
  return clientOptions;
};

// node_modules/@netlify/blobs/dist/main.js
var LEGACY_STORE_INTERNAL_PREFIX = "netlify-internal/legacy-namespace/";
var STATUS_OK = 200;
var STATUS_PRE_CONDITION_FAILED = 412;
var STATUS_CONFLICT = 409;
var Store = class _Store {
  constructor(options) {
    this.client = options.client;
    if ("deployID" in options) {
      _Store.validateDeployID(options.deployID);
      let name = DEPLOY_STORE_PREFIX + options.deployID;
      if (options.name) {
        name += `:${options.name}`;
      }
      this.name = name;
    } else if (options.name.startsWith(LEGACY_STORE_INTERNAL_PREFIX)) {
      const storeName = options.name.slice(LEGACY_STORE_INTERNAL_PREFIX.length);
      _Store.validateStoreName(storeName);
      this.name = storeName;
    } else {
      _Store.validateStoreName(options.name);
      this.name = SITE_STORE_PREFIX + options.name;
    }
  }
  async delete(key) {
    const res = await this.client.makeRequest({ key, method: "delete", storeName: this.name });
    await discardBody(res);
    if (![200, 204, 404].includes(res.status)) {
      throw new BlobsInternalError(res, {
        edgeAccess: this.client.edgeAccess,
        method: "delete",
        storeName: this.name
      });
    }
  }
  async deleteAll() {
    let totalDeletedBlobs = 0;
    let hasMore = true;
    while (hasMore) {
      const res = await this.client.makeRequest({ method: "delete", storeName: this.name });
      if (res.status !== 200) {
        await discardBody(res);
        throw new BlobsInternalError(res, {
          edgeAccess: this.client.edgeAccess,
          method: "delete",
          storeName: this.name
        });
      }
      const data = await res.json();
      if (typeof data.blobs_deleted !== "number") {
        throw new BlobsInternalError(res);
      }
      totalDeletedBlobs += data.blobs_deleted;
      hasMore = typeof data.has_more === "boolean" && data.has_more;
    }
    return {
      deletedBlobs: totalDeletedBlobs
    };
  }
  async get(key, options) {
    return withSpan(options?.span, "blobs.get", async (span) => {
      const { consistency, type } = options ?? {};
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.key": key,
        "blobs.type": type,
        "blobs.method": "GET",
        "blobs.consistency": consistency
      });
      const res = await this.client.makeRequest({
        consistency,
        key,
        method: "get",
        storeName: this.name
      });
      span?.setAttributes({
        "blobs.response.body.size": res.headers.get("content-length") ?? void 0,
        "blobs.response.status": res.status
      });
      if (res.status === 404) {
        await discardBody(res);
        return null;
      }
      if (res.status !== 200) {
        await discardBody(res);
        throw new BlobsInternalError(res);
      }
      if (type === void 0 || type === "text") {
        return res.text();
      }
      if (type === "arrayBuffer") {
        return res.arrayBuffer();
      }
      if (type === "blob") {
        return res.blob();
      }
      if (type === "json") {
        return res.json();
      }
      if (type === "stream") {
        return res.body;
      }
      await discardBody(res);
      throw new BlobsInternalError(res);
    });
  }
  async getMetadata(key, options = {}) {
    return withSpan(options?.span, "blobs.getMetadata", async (span) => {
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.key": key,
        "blobs.method": "HEAD",
        "blobs.consistency": options.consistency
      });
      const res = await this.client.makeRequest({
        consistency: options.consistency,
        key,
        method: "head",
        storeName: this.name
      });
      span?.setAttributes({
        "blobs.response.status": res.status
      });
      if (res.status === 404) {
        return null;
      }
      if (res.status !== 200 && res.status !== 304) {
        throw new BlobsInternalError(res);
      }
      const etag = res?.headers.get("etag") ?? void 0;
      const metadata = getMetadataFromResponse(res);
      const result = {
        etag,
        metadata
      };
      return result;
    });
  }
  async getWithMetadata(key, options) {
    return withSpan(options?.span, "blobs.getWithMetadata", async (span) => {
      const { consistency, etag: requestETag, type } = options ?? {};
      const headers = requestETag ? { "if-none-match": requestETag } : void 0;
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.key": key,
        "blobs.method": "GET",
        "blobs.consistency": options?.consistency,
        "blobs.type": type,
        "blobs.request.etag": requestETag
      });
      const res = await this.client.makeRequest({
        consistency,
        headers,
        key,
        method: "get",
        storeName: this.name
      });
      const responseETag = res?.headers.get("etag") ?? void 0;
      span?.setAttributes({
        "blobs.response.body.size": res.headers.get("content-length") ?? void 0,
        "blobs.response.etag": responseETag,
        "blobs.response.status": res.status
      });
      if (res.status === 404) {
        await discardBody(res);
        return null;
      }
      if (res.status !== 200 && res.status !== 304) {
        await discardBody(res);
        throw new BlobsInternalError(res);
      }
      const metadata = getMetadataFromResponse(res);
      const result = {
        etag: responseETag,
        metadata
      };
      if (res.status === 304 && requestETag) {
        return { data: null, ...result };
      }
      if (type === void 0 || type === "text") {
        return { data: await res.text(), ...result };
      }
      if (type === "arrayBuffer") {
        return { data: await res.arrayBuffer(), ...result };
      }
      if (type === "blob") {
        return { data: await res.blob(), ...result };
      }
      if (type === "json") {
        return { data: await res.json(), ...result };
      }
      if (type === "stream") {
        return { data: res.body, ...result };
      }
      await discardBody(res);
      throw new Error(`Invalid 'type' property: ${type}. Expected: arrayBuffer, blob, json, stream, or text.`);
    });
  }
  list(options = {}) {
    return withSpan(options.span, "blobs.list", (span) => {
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.method": "GET",
        "blobs.list.paginate": options.paginate ?? false
      });
      const iterator = this.getListIterator(options);
      if (options.paginate) {
        return iterator;
      }
      return collectIterator(iterator).then(
        (items) => items.reduce(
          (acc, item) => ({
            blobs: [...acc.blobs, ...item.blobs],
            directories: [...acc.directories, ...item.directories]
          }),
          { blobs: [], directories: [] }
        )
      );
    });
  }
  async set(key, data, options = {}) {
    return withSpan(options.span, "blobs.set", async (span) => {
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.key": key,
        "blobs.method": "PUT",
        "blobs.data.size": typeof data == "string" ? data.length : data instanceof Blob ? data.size : data.byteLength,
        "blobs.data.type": typeof data == "string" ? "string" : data instanceof Blob ? "blob" : "arrayBuffer",
        "blobs.atomic": Boolean(options.onlyIfMatch ?? options.onlyIfNew)
      });
      _Store.validateKey(key);
      const conditions = _Store.getConditions(options);
      const res = await this.client.makeRequest({
        conditions,
        body: data,
        key,
        metadata: options.metadata,
        method: "put",
        storeName: this.name
      });
      const etag = res.headers.get("etag") ?? "";
      span?.setAttributes({
        "blobs.response.etag": etag,
        "blobs.response.status": res.status
      });
      if (conditions) {
        if (res.status === STATUS_PRE_CONDITION_FAILED || res.status === STATUS_CONFLICT) {
          await discardBody(res);
          return { modified: false };
        }
        if (res.ok) {
          await discardBody(res);
          return { etag, modified: true };
        }
        throw await createBlobsInternalError(res, {
          edgeAccess: this.client.edgeAccess,
          method: "put",
          storeName: this.name
        });
      }
      if (res.status === STATUS_OK) {
        await discardBody(res);
        return {
          etag,
          modified: true
        };
      }
      throw await createBlobsInternalError(res, {
        edgeAccess: this.client.edgeAccess,
        method: "put",
        storeName: this.name
      });
    });
  }
  async setJSON(key, data, options = {}) {
    return withSpan(options.span, "blobs.setJSON", async (span) => {
      span?.setAttributes({
        "blobs.store": this.name,
        "blobs.key": key,
        "blobs.method": "PUT",
        "blobs.data.type": "json",
        "blobs.atomic": Boolean(options.onlyIfMatch ?? options.onlyIfNew)
      });
      _Store.validateKey(key);
      const conditions = _Store.getConditions(options);
      const payload = JSON.stringify(data);
      const headers = {
        "content-type": "application/json"
      };
      const res = await this.client.makeRequest({
        conditions,
        body: payload,
        headers,
        key,
        metadata: options.metadata,
        method: "put",
        storeName: this.name
      });
      const etag = res.headers.get("etag") ?? "";
      span?.setAttributes({
        "blobs.response.etag": etag,
        "blobs.response.status": res.status
      });
      if (conditions) {
        if (res.status === STATUS_PRE_CONDITION_FAILED || res.status === STATUS_CONFLICT) {
          await discardBody(res);
          return { modified: false };
        }
        if (res.ok) {
          await discardBody(res);
          return { etag, modified: true };
        }
        throw await createBlobsInternalError(res, {
          edgeAccess: this.client.edgeAccess,
          method: "put",
          storeName: this.name
        });
      }
      if (res.status === STATUS_OK) {
        await discardBody(res);
        return {
          etag,
          modified: true
        };
      }
      throw await createBlobsInternalError(res, {
        edgeAccess: this.client.edgeAccess,
        method: "put",
        storeName: this.name
      });
    });
  }
  static formatListResultBlob(result) {
    if (!result.key) {
      return null;
    }
    return {
      etag: result.etag,
      key: result.key
    };
  }
  static getConditions(options) {
    if ("onlyIfMatch" in options && "onlyIfNew" in options) {
      throw new Error(
        `The 'onlyIfMatch' and 'onlyIfNew' options are mutually exclusive. Using 'onlyIfMatch' will make the write succeed only if there is an entry for the key with the given content, while 'onlyIfNew' will make the write succeed only if there is no entry for the key.`
      );
    }
    if ("onlyIfMatch" in options && options.onlyIfMatch) {
      if (typeof options.onlyIfMatch !== "string") {
        throw new Error(`The 'onlyIfMatch' property expects a string representing an ETag.`);
      }
      return {
        onlyIfMatch: options.onlyIfMatch
      };
    }
    if ("onlyIfNew" in options && options.onlyIfNew) {
      if (typeof options.onlyIfNew !== "boolean") {
        throw new Error(
          `The 'onlyIfNew' property expects a boolean indicating whether the write should fail if an entry for the key already exists.`
        );
      }
      return {
        onlyIfNew: true
      };
    }
  }
  static validateKey(key) {
    if (key === "") {
      throw new Error("Blob key must not be empty.");
    }
    if (key.startsWith("/") || key.startsWith("%2F")) {
      throw new Error("Blob key must not start with forward slash (/).");
    }
    if (new TextEncoder().encode(key).length > 600) {
      throw new Error(
        "Blob key must be a sequence of Unicode characters whose UTF-8 encoding is at most 600 bytes long."
      );
    }
  }
  static validateDeployID(deployID) {
    if (!/^\w{1,24}$/.test(deployID)) {
      throw new Error(`'${deployID}' is not a valid Netlify deploy ID.`);
    }
  }
  static validateStoreName(name) {
    if (name.includes("/") || name.includes("%2F")) {
      throw new Error("Store name must not contain forward slashes (/).");
    }
    if (new TextEncoder().encode(name).length > 64) {
      throw new Error(
        "Store name must be a sequence of Unicode characters whose UTF-8 encoding is at most 64 bytes long."
      );
    }
  }
  getListIterator(options) {
    const { client, name: storeName } = this;
    const parameters = {};
    if (options?.prefix) {
      parameters.prefix = options.prefix;
    }
    if (options?.directories) {
      parameters.directories = "true";
    }
    return {
      [Symbol.asyncIterator]() {
        let currentCursor = null;
        let done = false;
        return {
          async next() {
            return withSpan(options?.span, "blobs.list.next", async (span) => {
              span?.setAttributes({
                "blobs.store": storeName,
                "blobs.method": "GET",
                "blobs.list.paginate": options?.paginate ?? false,
                "blobs.list.done": done,
                "blobs.list.cursor": currentCursor ?? void 0
              });
              if (done) {
                return { done: true, value: void 0 };
              }
              const nextParameters = { ...parameters };
              if (currentCursor !== null) {
                nextParameters.cursor = currentCursor;
              }
              const res = await client.makeRequest({
                method: "get",
                parameters: nextParameters,
                storeName
              });
              span?.setAttributes({
                "blobs.response.status": res.status
              });
              let blobs = [];
              let directories = [];
              if (![200, 204, 404].includes(res.status)) {
                await discardBody(res);
                throw new BlobsInternalError(res);
              }
              if (res.status === 404) {
                await discardBody(res);
                done = true;
              } else {
                const page = await res.json();
                if (page.next_cursor) {
                  currentCursor = page.next_cursor;
                } else {
                  done = true;
                }
                blobs = (page.blobs ?? []).map(_Store.formatListResultBlob).filter(Boolean);
                directories = page.directories ?? [];
              }
              return {
                done: false,
                value: {
                  blobs,
                  directories
                }
              };
            });
          }
        };
      }
    };
  }
};
var getDeployStoreRegion = (clientOptions, context) => {
  if (clientOptions.region) {
    return clientOptions.region;
  }
  if (clientOptions.edgeURL || clientOptions.uncachedEdgeURL) {
    if (!context.primaryRegion) {
      throw new Error(
        "When accessing a deploy store, the Netlify Blobs client needs to be configured with a region, and one was not found in the environment. To manually set the region, set the `region` property in the store options. If you are using the Netlify CLI, you may have an outdated version; run `npm install -g netlify-cli@latest` to update and try again."
      );
    }
    return context.primaryRegion;
  }
  return REGION_AUTO;
};
var getStore = (input, options) => {
  if (typeof input === "string") {
    const contextOverride = options?.siteID && options?.token ? { siteID: options?.siteID, token: options?.token } : void 0;
    const clientOptions = getClientOptions(options ?? {}, contextOverride);
    const client = new Client(clientOptions);
    return new Store({ client, name: input });
  }
  if (typeof input?.name === "string") {
    const { name } = input;
    const contextOverride = input?.siteID && input?.token ? { siteID: input?.siteID, token: input?.token } : void 0;
    const clientOptions = getClientOptions(input, contextOverride);
    if (!name) {
      throw new MissingBlobsEnvironmentError(["name"]);
    }
    const client = new Client(clientOptions);
    return new Store({ client, name });
  }
  if (typeof input?.deployID === "string") {
    const context = getEnvironmentContext();
    const clientOptions = getClientOptions(input, context);
    const { deployID } = input;
    if (!deployID) {
      throw new MissingBlobsEnvironmentError(["deployID"]);
    }
    clientOptions.region = getDeployStoreRegion(clientOptions, context);
    const client = new Client(clientOptions);
    return new Store({ client, deployID });
  }
  throw new Error(
    "The `getStore` method requires the name of the store as a string or as the `name` property of an options object"
  );
};

// netlify/functions/planer/speicher.mjs
var REGION = "eu-central-1";
var ableiten = (roh, zweck) => Buffer.from(crypto.hkdfSync("sha256", roh, "icon-planer", zweck, 32));
function zu(key, k, o) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(Buffer.from(k));
  const d = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(o))), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), d]);
}
function auf(key, k, b) {
  b = Buffer.from(b);
  const d = crypto.createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
  d.setAAD(Buffer.from(k));
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString("utf8"));
}
var ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
function speicher(roh, store = getStore({ name: "planer", region: REGION, consistency: "strong" })) {
  const key = ableiten(roh, "daten");
  const mit = async (k) => {
    const r = await store.getWithMetadata(k, { type: "arrayBuffer", consistency: "strong" });
    return r ? { o: auf(key, k, r.data), etag: r.etag } : null;
  };
  const S = {
    lies: async (k) => (await mit(k))?.o ?? null,
    // f gets the current value (or null) and returns the new one; undefined leaves the entry as it is. f may run several times.
    async aend(k, f, mal = 30) {
      for (let i = 0; i < mal; i++) {
        const a = await mit(k), n = await f(a ? a.o : null);
        if (n === void 0) return a ? a.o : null;
        let w;
        try {
          w = await store.set(k, ab(zu(key, k, n)), a ? { onlyIfMatch: a.etag } : { onlyIfNew: true });
        } catch (e) {
          if (!a || await mit(k)) throw e;
          w = { modified: false };
        }
        if (w.modified) return n;
        await new Promise((r) => setTimeout(r, Math.random() * Math.min(40 * 2 ** i, 900)));
      }
      throw Error("Eintrag ist dauernd belegt: " + k.split("/")[0]);
    },
    weg: (k) => store.delete(k),
    liste: async (p) => (await store.list({ prefix: p })).blobs.map((b) => b.key)
  };
  return S;
}

// netlify/functions/planer/kern.mjs
import crypto2 from "node:crypto";
import zlib2 from "node:zlib";
import { promisify } from "node:util";

// netlify/functions/planer/seiten.mjs
var T = {
  an: ["Anmelden", "", [["name", "Benutzername", "text", "username"], ["pw", "Passwort", "password", "current-password"]], "Anmelden", "anmelden"],
  erst: ["Planer einrichten", "Lege deinen Zugang als Administrator an. Danach kannst du das Team hinzuf\xFCgen.", [["anzeige", "Vor- und Nachname", "text", "name"], ["name", "Benutzername", "text", "username"], ["pw", "Passwort, mindestens 10 Zeichen", "password", "new-password"], ["pw2", "Passwort wiederholen", "password", "new-password"]], "Zugang anlegen", "einrichten"],
  code: ["Planer einrichten", "Lege deinen Zugang als Administrator an. Danach kannst du das Team hinzuf\xFCgen.", [["code", "Einrichtungscode", "text", "off"], ["anzeige", "Vor- und Nachname", "text", "name"], ["name", "Benutzername", "text", "username"], ["pw", "Passwort, mindestens 10 Zeichen", "password", "new-password"], ["pw2", "Passwort wiederholen", "password", "new-password"]], "Zugang anlegen", "einrichten"],
  neu: ["Eigenes Passwort festlegen", "Du bist mit einem Startpasswort angemeldet. W\xE4hle jetzt ein eigenes.", [["alt", "Startpasswort", "password", "current-password"], ["pw", "Neues Passwort, mindestens 10 Zeichen", "password", "new-password"], ["pw2", "Neues Passwort wiederholen", "password", "new-password"]], "Passwort speichern", "passwort"]
};
function seite(a, n, basis = "") {
  const [t, s, f, b, p] = T[a];
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}, ICON Standard Planer</title><style nonce="${n}">*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#f4f4f1;color:#111;font:16px/1.45 "IBM Plex Sans","Segoe UI",system-ui,sans-serif}header{background:#111;color:#fff;padding:16px 24px;font-weight:600;font-size:18px}main{width:min(400px,calc(100% - 32px));margin:min(12vh,96px) auto 32px}h1{font-size:28px;line-height:1.2;margin:0 0 8px}p{margin:0 0 20px;color:#5a5a5a}label{display:block;margin:0 0 16px;font-size:15px}input{display:block;width:100%;height:44px;margin-top:6px;padding:0 12px;border:1px solid #8a8a86;background:#fff;color:#111;font:inherit}input:focus-visible,button:focus-visible{outline:2px solid #c8321e;outline-offset:2px}button{width:100%;height:46px;margin-top:4px;border:0;background:#c8321e;color:#fff;font:inherit;font-weight:600;cursor:pointer}button:hover{background:#a52716}button:disabled{background:#8a8a86}#f{color:#a52716;margin:14px 0 0;min-height:24px}</style></head><body><header>ICON Standard Planer</header><main><h1>${t}</h1>${s ? `<p>${s}</p>` : ""}<form>${f.map(([k, l, y, c]) => `<label>${l}<input name="${k}" type="${y}" autocomplete="${c}" required${k === "name" ? ' autocapitalize="none" spellcheck="false"' : ""}></label>`).join("")}<button>${b}</button><p id="f" role="alert"></p></form></main><script nonce="${n}">const f=document.querySelector('form'),m=document.getElementById('f'),b=f.querySelector('button');f.querySelector('input').focus();f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));if('pw2' in d&&d.pw!==d.pw2){m.textContent='Die beiden Passw\xF6rter sind verschieden.';return}delete d.pw2;b.disabled=true;m.textContent='';try{const r=await fetch('${basis}/api/${p}',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}),o=await r.json();if(r.ok){location.replace('${basis}/');return}m.textContent=o.fehler}catch{m.textContent='Der Server antwortet nicht. Bitte gleich noch einmal versuchen.'}b.disabled=false}</script></body></html>`;
}

// netlify/functions/planer/kern.mjs
var BASIS = "/planer";
var scrypt = promisify(crypto2.scrypt);
var SC = { N: 32768, r: 8, p: 1, maxmem: 67108864 };
var hash = async (p) => {
  const s = crypto2.randomBytes(16);
  return s.toString("base64") + "$" + (await scrypt(p, s, 32, SC)).toString("base64");
};
var stimmt = async (p, h) => {
  const [s, k] = h.split("$");
  return crypto2.timingSafeEqual(await scrypt(p, Buffer.from(s, "base64"), 32, SC), Buffer.from(k, "base64"));
};
var LEER = crypto2.randomBytes(16).toString("base64") + "$" + crypto2.randomBytes(32).toString("base64");
var sha = (t) => crypto2.createHash("sha256").update(t).digest("hex");
var RUHE = 12 * 36e5;
var LANG = 7 * 864e5;
var FENSTER = 15 * 6e4;
var DA = 1e5;
var startPw = () => {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => a[crypto2.randomInt(a.length)]).join("")).join("-");
};
var pwOk = (p) => typeof p === "string" && p.length >= 10 && p.length <= 200;
var F = class extends Error {
  constructor(c, t, x) {
    super(t);
    this.c = c;
    this.x = x;
  }
};
var ID = /^[a-z0-9]{6,24}$/;
var NAME = /^[a-z0-9][a-z0-9._-]{2,39}$/;
var text = (v, n, l) => {
  if (typeof v !== "string" || !v.trim() || v.trim().length > n) throw new F(400, l);
  return v.trim();
};
var nameOk = (v) => {
  const n = text(v, 40, "Bitte einen Benutzernamen eingeben.").toLowerCase();
  if (!NAME.test(n)) throw new F(400, "Der Benutzername braucht 3 bis 40 Zeichen: Buchstaben ohne Umlaute, Ziffern, Punkt oder Bindestrich.");
  return n;
};
var schluessel = (t) => {
  const b = Buffer.from(String(t || "").trim(), "base64url");
  return b.length === 32 ? b : null;
};
var code = (roh) => ableiten(roh, "einrichten").toString("hex").slice(0, 20).replace(/.{4}(?=.)/g, "$&-");
var appZu = (roh, html) => {
  const iv = crypto2.randomBytes(12), c = crypto2.createCipheriv("aes-256-gcm", ableiten(roh, "app"), iv), d = Buffer.concat([c.update(zlib2.gzipSync(html, { level: 9 })), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), d]).toString("base64");
};
var appAuf = (roh, t) => {
  const b = Buffer.from(t, "base64"), d = crypto2.createDecipheriv("aes-256-gcm", ableiten(roh, "app"), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return zlib2.gunzipSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString("utf8");
};
var gleich = (a, b) => {
  const x = crypto2.createHash("sha256").update(a).digest(), y = crypto2.createHash("sha256").update(b).digest();
  return crypto2.timingSafeEqual(x, y);
};
var CSP = "default-src 'none';script-src 'unsafe-inline' 'unsafe-eval';style-src 'unsafe-inline';img-src data: blob:;font-src data:;connect-src 'self' data: blob:;base-uri 'none';form-action 'none';frame-ancestors 'none'";
function planer({ roh, daten, store }) {
  const S = speicher(roh, store), geheim = ableiten(roh, "bremse"), kurz = (t) => crypto2.createHmac("sha256", geheim).update(t).digest("hex").slice(0, 32);
  let html = null;
  const keks = (req, t, s) => `planer=${t}; Path=${BASIS}; HttpOnly; SameSite=Strict; Max-Age=${s}${new URL(req.url).protocol === "https:" ? "; Secure" : ""}`, marke = (req) => /(?:^|;\s*)planer=([\w-]{43})(?:;|$)/.exec(req.headers.get("cookie") || "")?.[1];
  const bremse = async (k, max) => {
    let voll;
    await S.aend("bremse/" + kurz(k), (a) => {
      const n = Date.now(), v = (a || []).filter((t) => n - t < FENSTER);
      voll = v.length >= max;
      return voll ? void 0 : [...v, n];
    });
    if (voll) throw new F(429, "Zu viele Versuche. Bitte in 15 Minuten noch einmal versuchen.");
  };
  const leute = async () => await S.lies("leute") || { nr: 0, l: [] }, aendU = (id, f) => S.aend("leute", (d) => {
    const u = d?.l.find((x) => x.id === id);
    if (!u) throw new F(404, "Diesen Benutzer gibt es nicht.");
    return f(u, d) === false ? void 0 : d;
  });
  const auf2 = async (req, u, H) => {
    const t = crypto2.randomBytes(32).toString("base64url"), n = Date.now();
    await S.aend("sitzung/" + sha(t), () => ({ u: u.id, sv: u.sv, seit: n, zuletzt: n }));
    H.set("set-cookie", keks(req, t, LANG / 1e3));
    try {
      const L = (await S.liste("sitzung/")).slice(0, 60);
      await Promise.all(L.map(async (k) => {
        const s = await S.lies(k);
        if (s && (n - s.zuletzt > RUHE || n - s.seit > LANG)) await S.weg(k);
      }));
      for (const k of (await S.liste("bremse/")).slice(0, 40)) {
        const v = await S.lies(k);
        if (v && !v.some((t2) => n - t2 < FENSTER)) await S.weg(k);
      }
    } catch (e) {
      console.error("Aufr\xE4umen:", e.message);
    }
  };
  async function wer(req) {
    const m = marke(req);
    if (!m) return null;
    const k = "sitzung/" + sha(m), [s, L] = await Promise.all([S.lies(k), leute()]);
    if (!s) return null;
    const n = Date.now(), u = L.l.find((x) => x.id === s.u && x.aktiv);
    if (!u || s.sv !== u.sv || n - s.zuletzt > RUHE || n - s.seit > LANG) {
      await S.weg(k);
      return null;
    }
    if (n - s.zuletzt > 6e5) {
      await S.aend(k, (a) => a ? { ...a, zuletzt: n } : void 0);
      await aendU(u.id, (x) => {
        x.gesehen = n;
      });
    }
    return { ...u, sitz: k, sk: sha(m).slice(0, 16) };
  }
  const ind = async () => await S.lies("verzeichnis") || { p: {}, bib: 0 }, ein = (d) => ({ name: d.name, n: d.n, bgf: d.bgf, t: d.t, rev: d.rev, von: d.von, ...d.weg ? { weg: d.weg } : {} });
  const indSetz = (id, d) => S.aend("verzeichnis", (v) => {
    v = v || { p: {}, bib: 0 };
    if ((v.p[id]?.rev || 0) >= d.rev) return void 0;
    v.p[id] = ein(d);
    return v;
  });
  const nach = async (id, d) => {
    try {
      await indSetz(id, d);
    } catch (e) {
      console.error("Verzeichnis:", e.message);
    }
  };
  const liste = (v) => Object.entries(v.p).filter(([, x]) => !x.weg).map(([id, x]) => ({ id, ...x })).sort((a, b) => b.t - a.t), bib = async () => await S.lies("material") || { rev: 0, m: {} };
  const admin = (u) => {
    if (u.rolle !== "admin") throw new F(403, "Das darf nur ein Administrator.");
  }, neuU = (d, name, a, rolle, h, neu) => {
    const id = ++d.nr;
    d.l.push({ id, name, anzeige: a, rolle, hash: h, aktiv: 1, neu, sv: 1, gesehen: null });
    return id;
  };
  async function api(req, H, p, k, ip, u) {
    const m = req.method;
    let g;
    if (p === "einrichten" && m === "POST") {
      await bremse("e" + ip, 10);
      if ((await leute()).l.length) throw new F(403, "Der Planer ist schon eingerichtet.");
      if (!gleich(String(k.code || "").trim().toLowerCase(), code(roh))) throw new F(403, "Der Einrichtungscode stimmt nicht.");
      const name = nameOk(k.name), a = text(k.anzeige, 80, "Bitte den Namen eingeben.");
      if (!pwOk(k.pw)) throw new F(400, "Das Passwort braucht mindestens 10 Zeichen.");
      const h = await hash(k.pw);
      const d = await S.aend("leute", (d2) => {
        if (d2?.l.length) throw new F(403, "Der Planer ist schon eingerichtet.");
        d2 = { nr: 0, l: [] };
        neuU(d2, name, a, "admin", h, 0);
        return d2;
      });
      await auf2(req, d.l[0], H);
      return { ok: 1 };
    }
    if (p === "anmelden" && m === "POST") {
      const name = String(k.name || "").trim().toLowerCase().slice(0, 60), pw = String(k.pw || "").slice(0, 200);
      await bremse("i" + ip, 40);
      await bremse("u" + ip + "|" + name, 6);
      const x = (await leute()).l.find((x2) => x2.name === name && x2.aktiv), ok = await stimmt(pw, x ? x.hash : LEER);
      if (!x || !ok) throw new F(401, "Benutzername oder Passwort stimmt nicht.");
      await S.weg("bremse/" + kurz("u" + ip + "|" + name));
      const alt = marke(req);
      if (alt) await S.weg("sitzung/" + sha(alt));
      await auf2(req, x, H);
      return { ok: 1, neu: x.neu };
    }
    if (!u) throw new F(401, "Bitte neu anmelden.");
    if (p === "abmelden" && m === "POST") {
      await S.weg(u.sitz);
      H.set("set-cookie", keks(req, "", 0));
      return { ok: 1 };
    }
    if (p === "passwort" && m === "POST") {
      await bremse("p" + u.id, 10);
      if (!await stimmt(String(k.alt || "").slice(0, 200), u.hash)) throw new F(400, "Das bisherige Passwort stimmt nicht.");
      if (!pwOk(k.pw)) throw new F(400, "Das neue Passwort braucht mindestens 10 Zeichen.");
      if (k.pw === k.alt) throw new F(400, "Bitte ein anderes Passwort w\xE4hlen als bisher.");
      const h = await hash(k.pw);
      let sv;
      await aendU(u.id, (x) => {
        if (x.hash !== u.hash) throw new F(409, "Das Passwort wurde gerade an anderer Stelle ge\xE4ndert. Bitte neu anmelden.");
        x.hash = h;
        x.neu = 0;
        sv = ++x.sv;
      });
      await S.aend(u.sitz, (a) => a ? { ...a, sv } : void 0);
      await S.weg("bremse/" + kurz("p" + u.id));
      return { ok: 1 };
    }
    if (u.neu) throw new F(403, "Bitte zuerst ein eigenes Passwort festlegen.");
    if (p === "stand" && m === "POST") {
      const n = Date.now(), pr = ID.test(k.p || "") ? k.p : null;
      let [v, d] = await Promise.all([ind(), S.lies("dabei")]);
      d = d || {};
      const e = d[u.sk];
      if (pr && (!e || e.p !== pr || n - e.t > 4e4)) try {
        d = await S.aend("dabei", (a) => {
          const r = {};
          for (const s in a || {}) if (n - a[s].t < DA) r[s] = a[s];
          r[u.sk] = { p: pr, u: u.id, a: u.anzeige, t: n };
          return r;
        }, 3);
      } catch {
      }
      return { projekte: liste(v), bib: v.bib, dabei: [...new Set(Object.values(d).filter((x) => pr && x.p === pr && x.u !== u.id && n - x.t < DA).map((x) => x.a))] };
    }
    if (g = /^projekte\/([^/]+)$/.exec(p)) {
      const id = g[1], key = "projekt/" + id;
      if (!ID.test(id)) throw new F(400, "Ung\xFCltige Projektkennung.");
      if (m === "GET") {
        const a = await S.lies(key);
        if (!a || a.weg) throw new F(410, "Dieses Projekt wurde gel\xF6scht.");
        await Promise.all([S.aend("eigen/" + u.id, (x) => x?.akt === id ? void 0 : { ...x, akt: id }), nach(id, a)]);
        return { id, rev: a.rev, t: a.t, von: a.von, projekt: a.projekt };
      }
      if (m === "PUT") {
        if (!k.projekt || typeof k.projekt !== "object" || !Array.isArray(k.projekt.mods) || !Number.isInteger(k.rev)) throw new F(400, "Das Projekt ist unvollst\xE4ndig.");
        const j = JSON.stringify(k.projekt);
        if (j.length > 25e5) throw new F(413, "Das Projekt ist zu gro\xDF.");
        const t = Date.now();
        let d;
        await S.aend(key, (a) => {
          if (a?.weg) throw new F(410, "Dieses Projekt wurde gel\xF6scht.", { von: a.von });
          if (a && a.rev === k.rev + 1 && a.uid === u.id && JSON.stringify(a.projekt) === j) {
            d = a;
            return void 0;
          }
          if ((a?.rev || 0) !== k.rev) throw new F(a ? 409 : 410, "Das Projekt wurde inzwischen ge\xE4ndert.", a && { von: a.von, t: a.t, rev: a.rev });
          return d = { name: String(k.projekt.info?.name || "").slice(0, 200), n: k.projekt.mods.length, bgf: Number.isFinite(k.bgf) ? k.bgf : 0, t, rev: k.rev + 1, von: u.anzeige, uid: u.id, projekt: k.projekt };
        });
        await nach(id, d);
        return { rev: d.rev, t: d.t, von: d.von };
      }
      if (m === "DELETE") {
        let d;
        await S.aend(key, (a) => {
          if (!a || a.weg) {
            d = a;
            return void 0;
          }
          return d = { ...a, weg: Date.now(), von: u.anzeige, uid: u.id, rev: a.rev + 1 };
        });
        if (d) await nach(id, d);
        return { ok: 1 };
      }
    }
    if (p === "material" && m === "GET") return bib();
    if (p === "material" && m === "POST") {
      if (!k.m || typeof k.m !== "object") throw new F(400, "Keine Eintr\xE4ge.");
      const e = Object.entries(k.m).slice(0, 5e3), b = await S.aend("material", (b2) => {
        b2 = b2 || { rev: 0, m: {} };
        for (const [s, v] of e) {
          if (!s || s.length > 300 || s === "__proto__" || !v || typeof v !== "object") continue;
          const r = { t: Date.now() };
          for (const f of ["n", "e", "g", "lief", "art"]) if (v[f] !== void 0) r[f] = String(v[f]).slice(0, 300);
          for (const f of ["ek", "zu", "ep"]) if (v[f] !== "" && v[f] !== null && Number.isFinite(+v[f])) r[f] = +v[f];
          for (const f of ["eig", "del"]) if (v[f]) r[f] = 1;
          b2.m[s] = r;
        }
        b2.rev++;
        return b2;
      });
      await S.aend("verzeichnis", (v) => {
        v = v || { p: {}, bib: 0 };
        if (v.bib >= b.rev) return void 0;
        v.bib = b.rev;
        return v;
      });
      return b;
    }
    if (p === "einst" && m === "PUT") {
      const e = k.e && typeof k.e === "object" ? k.e : {};
      if (JSON.stringify(e).length > 5e3) throw new F(400, "Zu viele Einstellungen.");
      await S.aend("eigen/" + u.id, (x) => ({ ...x, einst: e }));
      return { ok: 1 };
    }
    if (p === "benutzer" && m === "GET") {
      admin(u);
      const [L, v] = await Promise.all([leute(), ind()]);
      return { leute: L.l.map(({ id, name, anzeige, rolle, aktiv, neu, gesehen }) => ({ id, name, anzeige, rolle, aktiv, neu, gesehen })).sort((a, b) => a.anzeige.localeCompare(b.anzeige, "de")), weg: Object.entries(v.p).filter(([, x]) => x.weg).map(([id, x]) => ({ id, name: x.name, weg: x.weg, von: x.von })).sort((a, b) => b.weg - a.weg).slice(0, 200) };
    }
    if (p === "benutzer" && m === "POST") {
      admin(u);
      const name = nameOk(k.name), a = text(k.anzeige, 80, "Bitte den Namen eingeben."), pw = startPw(), h = await hash(pw);
      await S.aend("leute", (d) => {
        if (d.l.some((x) => x.name === name)) throw new F(400, "Diesen Benutzernamen gibt es schon.");
        if (d.l.length >= 200) throw new F(400, "Mehr Benutzer sind nicht m\xF6glich.");
        neuU(d, name, a, k.rolle === "admin" ? "admin" : "team", h, 1);
        return d;
      });
      return { pw };
    }
    if ((g = /^benutzer\/(\d+)$/.exec(p)) && m === "POST") {
      admin(u);
      const id = +g[1];
      if (id === u.id) throw new F(400, "Den eigenen Zugang kann nur ein anderer Administrator \xE4ndern.");
      if (!["sperren", "freigeben", "rolle", "passwort"].includes(k.tat)) throw new F(400, "Unbekannte Aktion.");
      const pw = k.tat === "passwort" ? startPw() : void 0, h = pw && await hash(pw);
      await aendU(id, (x, d) => {
        if (!d.l.some((y) => y.id === u.id && y.aktiv && y.rolle === "admin")) throw new F(403, "Das darf nur ein Administrator.");
        if (k.tat === "sperren") {
          x.aktiv = 0;
          x.sv++;
        } else if (k.tat === "freigeben") x.aktiv = 1;
        else if (k.tat === "rolle") x.rolle = x.rolle === "admin" ? "team" : "admin";
        else {
          x.hash = h;
          x.neu = 1;
          x.sv++;
        }
      });
      return { ok: 1, pw };
    }
    if ((g = /^zurueck\/([a-z0-9]{6,24})$/.exec(p)) && m === "POST") {
      admin(u);
      let d;
      await S.aend("projekt/" + g[1], (a) => {
        if (!a?.weg) {
          d = a;
          return void 0;
        }
        d = { ...a, t: Date.now(), rev: a.rev + 1 };
        delete d.weg;
        return d;
      });
      if (d) await nach(g[1], d);
      return { ok: 1 };
    }
    throw new F(404, "Nicht gefunden.");
  }
  async function appSeite(u) {
    let [v, b, x, K] = await Promise.all([ind(), bib(), S.lies("eigen/" + u.id), S.liste("projekt/")]);
    const fehlt = K.map((k) => k.slice(8)).filter((id) => !v.p[id]);
    if (fehlt.length) {
      for (const id of fehlt.slice(0, 20)) {
        const d = await S.lies("projekt/" + id);
        if (d) await nach(id, d);
      }
      v = await ind();
    }
    const l = liste(v);
    let i = l.find((e) => e.id === x?.akt) || l[0], a = i && await S.lies("projekt/" + i.id);
    if (a?.weg) a = null;
    if (a) i = Object.assign(i, ein(a));
    const t = JSON.stringify({ basis: BASIS, takt: 1e4, ich: { name: u.name, anzeige: u.anzeige, rolle: u.rolle }, projekte: l, akt: a ? i.id : null, projekt: a?.projekt || null, bib: b, einst: x?.einst || {} }).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
    html ??= appAuf(roh, daten);
    return html.replace("<head>", () => "<head><script>window.TEAM=" + t + "</script>");
  }
  return async (req, ip) => {
    const H = new Headers({ "cache-control": "private, no-store", "netlify-cdn-cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow" }), json = (c, o) => {
      H.set("content-type", "application/json; charset=utf-8");
      return new Response(JSON.stringify(o), { status: c, headers: H });
    };
    try {
      const U = new URL(req.url), pfad = U.pathname;
      if (pfad.startsWith(BASIS + "/api/")) {
        let k = {}, u2 = null;
        const p = pfad.slice(BASIS.length + 5);
        if (req.method !== "GET") {
          let o = null;
          try {
            o = new URL(req.headers.get("origin")).host;
          } catch {
          }
          if (o !== U.host || !/^application\/json/.test(req.headers.get("content-type") || "")) throw new F(403, "Diese Anfrage ist nicht erlaubt.");
        }
        if (!["einrichten", "anmelden"].includes(p)) {
          u2 = await wer(req);
          if (!u2) throw new F(401, "Bitte neu anmelden.");
        }
        if (req.method !== "GET") {
          const s = await req.text();
          if (s.length > (u2 ? 4e6 : 1e4)) throw new F(413, "Das Projekt ist zu gro\xDF.");
          try {
            k = s ? JSON.parse(s) : {};
          } catch {
            k = null;
          }
          if (!k || typeof k !== "object") throw new F(400, "Die Anfrage ist unvollst\xE4ndig.");
        }
        return json(200, await api(req, H, p, k, ip, u2));
      }
      if (req.method !== "GET" && req.method !== "HEAD") throw new F(405, "Nicht erlaubt.");
      if (pfad !== BASIS + "/") {
        H.set("location", BASIS + "/");
        return new Response(null, { status: 302, headers: H });
      }
      const u = await wer(req);
      H.set("content-type", "text/html; charset=utf-8");
      if (u && !u.neu) {
        H.set("content-security-policy", CSP);
        return new Response(await appSeite(u), { headers: H });
      }
      const nonce = crypto2.randomBytes(16).toString("base64");
      H.set("content-security-policy", `default-src 'none';script-src 'nonce-${nonce}';style-src 'nonce-${nonce}';connect-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'`);
      return new Response(seite(u ? "neu" : (await leute()).l.length ? "an" : "code", nonce, BASIS), { headers: H });
    } catch (e) {
      if (!(e instanceof F)) console.error(e);
      return json(e instanceof F ? e.c : 500, { fehler: e instanceof F ? e.message : "Auf dem Server ist ein Fehler aufgetreten.", ...e.x || {} });
    }
  };
}
export {
  ableiten,
  appZu,
  planer,
  schluessel,
  speicher
};
