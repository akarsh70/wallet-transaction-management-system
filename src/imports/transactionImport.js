const fs = require('fs');
const { parse } = require('csv-parse');
const { withTransaction } = require('../config/db');
const transactionRepository = require('../repositories/transaction.repository');
const config = require('../config');
const logger = require('../logger');

const VALID_TYPES = new Set(['deposit', 'withdraw', 'transfer_in', 'transfer_out']);

function mapRecord(record) {
  const reference = String(record.reference || '').trim();
  const walletId = Number(record.wallet_id);
  const type = String(record.type || '').trim();
  const amount = Number(record.amount);
  const status = String(record.status || 'completed').trim();

  if (!reference || !Number.isInteger(walletId) || !VALID_TYPES.has(type) || !(amount > 0)) {
    return null;
  }

  return {
    reference,
    walletId,
    counterpartyWalletId: null,
    type,
    amount,
    status
  };
}

async function flushChunk(chunk) {
  return withTransaction((connection) => transactionRepository.bulkInsert(chunk, connection));
}

async function importTransactionsFromFile(filePath) {
  const chunkSize = config.importChunkSize;
  const parser = fs.createReadStream(filePath).pipe(
    parse({ columns: true, trim: true, skip_empty_lines: true })
  );

  let chunk = [];
  const summary = { processed: 0, inserted: 0, skipped: 0 };

  for await (const record of parser) {
    summary.processed += 1;
    const mapped = mapRecord(record);
    if (!mapped) {
      summary.skipped += 1;
      continue;
    }

    chunk.push(mapped);
    if (chunk.length >= chunkSize) {
      summary.inserted += await flushChunk(chunk);
      chunk = [];
    }
  }

  if (chunk.length > 0) {
    summary.inserted += await flushChunk(chunk);
  }

  summary.skipped = summary.processed - summary.inserted;
  logger.info('Transaction import completed', summary);
  return summary;
}

module.exports = { importTransactionsFromFile };
