// Error classes for the Hireko local proxy. The .message of each one is the
// text the model sees in a tool result, so it says what happened and what to do.

const API_GATEWAY_LIMIT_SECONDS = 29;

export class HirekoError extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
  }
}

export class HirekoUserError extends HirekoError {}

export class PackageConfigError extends HirekoError {}

export class SignInRequiredError extends HirekoError {
  constructor(message = 'You are not signed in to Hireko. Call the login tool with your company name (the <company> in recruiter-<company>... (your recruiter site address)).') {
    super(message);
  }
}

export class SignInPendingError extends HirekoError {
  constructor(loginUrl) {
    super(`Finish signing in to Hireko in the browser tab that opened (${loginUrl}), then call this tool again.`);
    this.loginUrl = loginUrl;
  }
}

export class FacadeTimeoutError extends HirekoError {
  constructor(timeoutMilliseconds) {
    const timeoutSeconds = Math.ceil(timeoutMilliseconds / 1000);
    super(`Hireko did not answer within ${timeoutSeconds} s (gateway limit ${API_GATEWAY_LIMIT_SECONDS} s); try again.`);
    this.timeoutMilliseconds = timeoutMilliseconds;
  }
}

export class FacadeStageMismatchError extends HirekoError {
  constructor(stage) {
    super(`Hireko refused the request (HTTP 403): this plugin package is built for the '${stage}' stage, and the server deployment it reached serves a different stage. Install the Hireko package for the stage you want; do not pass a stage argument.`);
    this.stage = stage;
  }
}

export class FacadeInvalidArgumentsError extends HirekoError {
  constructor(serverMessage) {
    super(`Hireko rejected the tool arguments: ${serverMessage}. Fix the arguments and call the tool again; never pass tenant or stage.`);
    this.serverMessage = serverMessage;
  }
}

export class FacadeProtocolError extends HirekoError {}

export class FacadeUnreachableError extends HirekoError {
  constructor(causeMessage) {
    super(`Could not reach Hireko (${causeMessage}). Check the network connection and try again.`);
  }
}
