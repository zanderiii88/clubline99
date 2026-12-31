import {clubPayroll} from './wage-planning.js?v=1.116.0';
import {clubTransferFunds} from './transfer-interest.js?v=1.116.0';
import {commercialIncome} from './finance-model.js?v=1.124.0';

// Reward sustained top-half finishes in the current division.
export function boardBonus(c,id){
 const div=c.divisions?.[id];
 if(!div)return 0;
 let bonus=0;
 for(const h of (c.divisionHistory||[]).slice(-3).reverse()){
  const table=h.tables?.[div],rank=table?.findIndex(t=>t.id===id);
  if(!(rank>=0)||rank>=table.length/2)break;
  bonus+=.08*(1-2*rank/table.length);
 }
 return bonus;
}
// Legacy saves start at their current season: no backdated allocations on load.
export function initialiseAIFunding(c){c.aiFunding??={season:c.season,allocated:0};return c.aiFunding;}
export function refreshAIFunding(c,league){
 const funding=initialiseAIFunding(c);if(c.season<=funding.season)return {clubs:0,total:0};
 let clubs=0,total=0;c.aiBudgets??={};
 for(const club of league.clubs){
  if(club.id===c.clubId)continue;
  const factor=club.commercialWeekly>0?commercialIncome(c,club)/club.commercialWeekly:1,reference=Math.max(0,club.budget||0)*Math.max(.25,Math.min(4,factor)),funds=clubTransferFunds(c,league,club.id);
  // Estimate sustainable weekly wages from sponsorship and the board's budget.
  // Retain a minimum grant even when inherited contracts are expensive.
  const wages=clubPayroll(c,league,club.id);
  const target=Math.max(5000,commercialIncome(c,club)+reference/45);
  const flexibility=Math.max(.55,Math.min(1.10,1.2-.2*wages/target));
  const reserve=Math.min(reference*.15,Math.max(0,funds-reference)*.15);
  const grant=reference*(.25*flexibility+boardBonus(c,club.id))-reserve;
  const allowance=Math.floor(Math.max(0,Math.min(grant,reference*2-funds))/1000)*1000;
  if(!allowance)continue;c.aiBudgets[club.id]=funds+allowance;total+=allowance;clubs++;
 }
 funding.season=c.season;funding.allocated+=total;
 if(total)c.news.push({date:c.date,kind:'world-finance',text:`Other clubs' annual transfer budgets reviewed: ${clubs} clubs receive a combined £${total.toLocaleString('en-GB')} in new board allocations. Existing transfer balances carry forward.`});
 return {clubs,total};
}
