/* Isolated, read-only embed: no storefront globals, tracking, storage or checkout code. */
(()=>{'use strict';const data=JSON.parse(document.getElementById('quiz-data').textContent),host=document.getElementById('quiz');let answers=[];
function add(tag,text,parent=host){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;}
function draw(){host.replaceChildren();const step=answers.length;if(step<data.questions.length){const q=data.questions[step];add('p',`Question ${step+1} of ${data.questions.length}`);const heading=add('h2',q.q);heading.tabIndex=-1;for(const option of q.options){const button=add('button',option.label);button.type='button';button.onclick=()=>{answers.push(option);draw();};}if(step){const back=add('button','Back');back.type='button';back.onclick=()=>{answers.pop();draw();};}heading.focus();return;}
 const category=answers[0].tag,budget=answers[3],min=budget.min||0,max=budget.max||Infinity;
 const matches=data.products.filter(p=>(category==='any'||p.category===category)&&p.price>=min&&(budget.tag==='budget'?p.price<max:p.price<=max)).slice(0,4);
 const heading=add('h2','Catalog options to explore');heading.tabIndex=-1;heading.focus();add('p','Selected by category and budget only. Scent family, occasion and strength are conversation prompts, not catalog-verified filters. These are not ranked best matches.');
 if(matches.length){const list=add('ul','');for(const p of matches){const li=add('li','',list),a=add('a',`${p.name} · $${p.price.toFixed(2)} USD`,li);a.href='https://www.perfumeregistry.com/products/'+encodeURIComponent(p.slug);a.target='_blank';a.rel='noopener';}}else add('p','No exact category/budget listings in this snapshot. Try another budget; no unrelated substitutes were added.');
 const restart=add('button','Start again');restart.type='button';restart.onclick=()=>{answers=[];draw();};}
draw();})();
