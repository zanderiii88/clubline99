// Permanent deals are recorded at completion. Loan and summer deal records
// already carry both clubs, so older saves can supply those entries directly.
export function recordTransfer(c, id, from, to, fee) {
 const history = c.transferHistory ??= [];
 history.push({id, from, to, fee, date:c.date});
}

export function validTransferHistory(history, players, clubs, today) {
 return history === undefined || Array.isArray(history) && history.every(move =>
  move && players.has(move.id) && (move.from === 'FREE' || clubs.has(move.from)) &&
  clubs.has(move.to) && move.from !== move.to && Number.isFinite(move.fee) && move.fee >= 0 &&
  /^\d{4}-\d{2}-\d{2}$/.test(move.date) && Number.isFinite(Date.parse(move.date)) && move.date <= today);
}

export function clubMovements(c, clubId) {
 const relevant = move => move.from === clubId || move.to === clubId;
 const transfers = (c.transferHistory || []).filter(relevant).map(move => ({
  ...move, kind:move.from === 'FREE' ? 'Free signing' : 'Transfer'
 }));
 for (const deal of c.futureTransfers || []) {
  if (deal.status !== 'completed' || !relevant(deal)) continue;
  transfers.push({...deal, date:deal.completedOn || deal.arrival, kind:'Transfer'});
 }
 const loans = [];
 const allLoans = [...Object.entries(c.loans || {}).map(([id, loan]) => ({...loan,id})), ...(c.loanHistory || [])];
 for (const loan of allLoans) {
  if (loan.parent !== clubId && loan.to !== clubId) continue;
  if (loan.start) loans.push({...loan, from:loan.parent, date:loan.start, kind:'Loan'});
  if (loan.returned) loans.push({...loan, from:loan.to, to:loan.parent, date:loan.returned, kind:'Loan return'});
 }
 return [...transfers, ...loans].reverse().sort((a,b) => b.date.localeCompare(a.date));
}
