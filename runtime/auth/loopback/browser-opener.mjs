// Opens a URL in the user's default browser through the platform's own
// launcher. execFile passes the URL as one argument, so no shell parses it.

const BROWSER_LAUNCHERS_BY_PLATFORM = {
  darwin: (url) => ({ command: 'open', commandArguments: [url] }),
  win32: (url) => ({ command: 'rundll32', commandArguments: ['url.dll,FileProtocolHandler', url] }),
};

function freedesktopLauncher(url) {
  return { command: 'xdg-open', commandArguments: [url] };
}

export function createBrowserOpener({ platform, execFileFunction, logger }) {
  const launcherFor = BROWSER_LAUNCHERS_BY_PLATFORM[platform] ?? freedesktopLauncher;
  return (url) => {
    const { command, commandArguments } = launcherFor(String(url));
    execFileFunction(command, commandArguments, (error) => reportLaunchFailure(logger, command, error));
  };
}

function reportLaunchFailure(logger, command, error) {
  if (error == null) return;
  const code = error.code ?? (error.message?.endsWith(' ENOENT') ? 'ENOENT' : 'unknown');
  logger.warn('browser_open_failed', { command, code });
}
