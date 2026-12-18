/**
 * Argumente für `opencode run`. Die Nachricht steht vor den Anhängen: `--file` nimmt mehrere Werte an
 * und würde eine Nachricht dahinter als weitere Datei lesen (#93).
 */
export function opencodeArgs({ agent, command, session, title, message, files = [] }) {
  const args = ['run', '--print-logs', '--format', 'json', '--agent', agent];
  if (command) args.push('--command', command);
  if (session) args.push('--session', session);
  else args.push('--title', title);
  args.push(message ?? '');
  for (const f of files) args.push('--file', f);
  return args;
}
