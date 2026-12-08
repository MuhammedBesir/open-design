#!/usr/bin/env node
import { CliError } from '../src/api.mjs';
import { main } from '../src/cli.mjs';

main()
  .then(code => {
    process.exitCode = code;
  })
  .catch(err => {
    if (err instanceof CliError) {
      console.error(`error: ${err.message}`);
    } else {
      console.error(`error: ${err?.message ?? err}`);
    }
    process.exitCode = err instanceof CliError ? err.exitCode : 1;
  });
