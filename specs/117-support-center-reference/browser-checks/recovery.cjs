process.env.QA_BROWSER='chrome';process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs');const path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();const checks=[];try{
await b.send('Network.enable');await b.send('Network.setCacheDisabled',{cacheDisabled:true});await b.send('Network.setBlockedURLs',{urls:['*loadSupportArticles*']});
await b.navigate('/ho-tro','!!document.querySelector(".support-result-state[role=alert]")');checks.push({name:'Real article chunk failure has an actionable error state',passed:await b.run('!!document.querySelector(".support-result-state[role=alert] button")')});
await b.send('Network.setBlockedURLs',{urls:[]});await b.run('document.querySelector(".support-result-state[role=alert] button").click()');
await b.until('document.querySelectorAll(".support-article-card").length===5',5000);checks.push({name:'Retry recovers actual five articles after chunk transport failure',passed:true});
}catch(e){checks.push({name:'Recovery completes',passed:false,error:e.message})}finally{await b.close();fs.writeFileSync(path.join(__dirname,'recovery.json'),JSON.stringify(checks,null,2));console.log(JSON.stringify(checks));if(checks.some(c=>!c.passed))process.exitCode=1;}})();
