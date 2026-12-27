const labels=['Sales','Bookings','Technical support','Accounts','Manual review']
const prompts=['I need a quote for a new bathroom. Can you arrange a site visit?','Please move my appointment to Friday morning.','The sensor stopped working. It keeps showing an error.','I was charged twice for the same invoice.']
const replies=['Thanks for your enquiry. Could you share the project location, scope and preferred timing so we can prepare an estimate?','Could you confirm the booking reference and two preferred times? We’ll check availability before changing your appointment.','Could you tell us which system is affected and when the fault started? Please omit passwords and private details.','Could you provide your invoice reference so we can check the transaction? Please leave out payment card details.','Thanks for getting in touch. Could you tell us a little more about what you need so we can direct your request?']
const training=[
 ['how much does it cost','request quote price project new website','site visit estimate renovation bathroom','interested in your services pricing proposal','buy product sales enquiry rates'],
 ['change booking appointment schedule move time','available next week reschedule visit','cancel reservation book meeting consultation','tomorrow friday morning time slot','postpone afternoon booking'],
 ['broken issue fault cannot connect repair','sensor offline stopped working website down','error technical support bug problem','login failed app crash equipment damage','urgent help fix outage'],
 ['invoice receipt refund payment billing','charged twice duplicate transaction money','pay balance accounts overdue statement','tax invoice wrong charge','dispute debit refund bill']
]
const tokenize=t=>t.toLowerCase().match(/[a-z]{3,}/g)?.filter(w=>!['the','for','and','your','can','was','this','please','with','have','you','our','need','get','would','not'].includes(w))||[]
function classify(t){
 const docs=training.map(a=>a.flatMap(tokenize)),vocab=new Set(docs.flat())
 const q=tokenize(t).filter(w=>vocab.has(w))
 const scores=docs.map((a,i)=>({i,score:q.reduce((s,w)=>s+Math.log((1+a.filter(x=>x===w).length)/(vocab.size+a.length)),0)})).sort((a,b)=>b.score-a.score)
 return !q.length||scores[0].score-scores[1].score<0.26?4:scores[0].i
}
