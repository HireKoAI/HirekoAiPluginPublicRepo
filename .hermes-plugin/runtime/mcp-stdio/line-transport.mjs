// Newline-delimited JSON-RPC over stdio. stdout receives MCP messages only; logs go to stderr.
import { createInterface } from 'node:readline';

function parseLineOrUndefined(line, logger) {
  try {
    return { message: JSON.parse(line) };
  } catch {
    logger.warn('stdin-line-unparseable', { lineLength: line.length });
    return undefined;
  }
}

export function createLineTransport({ standardInput, standardOutput, logger, onMessage, onEnd = () => {} }) {
  const lineReader = createInterface({ input: standardInput, crlfDelay: Infinity });
  const deliverParsedLine = (parsedLine) => parsedLine && onMessage(parsedLine.message);
  const deliverLine = (line) => deliverParsedLine(line.trim() === '' ? undefined : parseLineOrUndefined(line, logger));
  lineReader.on('line', deliverLine);
  lineReader.on('close', onEnd);
  return {
    send: (message) => standardOutput.write(`${JSON.stringify(message)}\n`),
    close: () => lineReader.close(),
  };
}
