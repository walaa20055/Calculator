const displayEl = document.getElementById('display');
const miniExprEl = document.getElementById('mini-expression');
const buttons = document.querySelectorAll('button');
let expression = '';
let lastResultError = false;

function isOperator(ch){ return ['+','-','*','/','%'].includes(ch); }
function precedence(op){ if(op === '+' || op === '-') return 1; if(op === '*' || op === '/' || op === '%') return 2; return 0; }

function cleanNumber(n){
  if (!isFinite(n) || Number.isNaN(n)) return 'Error';
  let s = Number.parseFloat(n).toPrecision(12);
  s = parseFloat(s).toString();
  return s;
}

function infixToPostfix(tokens){
  const output = [];
  const ops = [];
  for(let t of tokens){
    if (!isNaN(t)) { output.push(t); }
    else if (t === '(') { ops.push(t); }
    else if (t === ')'){
      while(ops.length && ops[ops.length-1] !== '(') output.push(ops.pop());
      ops.pop();
    }
    else if (isOperator(t)){
      while(ops.length && isOperator(ops[ops.length-1]) && precedence(ops[ops.length-1]) >= precedence(t)){
        output.push(ops.pop());
      }
      ops.push(t);
    }
  }
  while(ops.length) output.push(ops.pop());
  return output;
}

function evalPostfix(postfix){
  const st = [];
  for(let tk of postfix){
    if (!isNaN(tk)) st.push(parseFloat(tk));
    else {
      const b = st.pop();
      const a = st.pop();
      if (a === undefined || b === undefined) return NaN;
      if ((tk === '/' || tk === '%') && b === 0) return NaN;
      let res = 0;
      switch(tk){
        case '+': res = a + b; break;
        case '-': res = a - b; break;
        case '*': res = a * b; break;
        case '/': res = a / b; break;
        case '%': res = a % b; break;
        default: return NaN;
      }
      st.push(res);
    }
  }
  return st.length ? st[0] : NaN;
}

function tokenize(expr){
  const tokens = [];
  let num = '';
  for(let i=0;i<expr.length;i++){
    const ch = expr[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') { num += ch; }
    else {
      if (num.length) { tokens.push(num); num = ''; }
      if (ch.trim() === '') continue;
      tokens.push(ch);
    }
  }
  if (num.length) tokens.push(num);
  return tokens;
}

function evaluateExpression(expr){
  try{
    const tokens = tokenize(expr.replace(/×/g,'*').replace(/÷/g,'/'));
    const postfix = infixToPostfix(tokens);
    const result = evalPostfix(postfix);
    return cleanNumber(result);
  }catch(e){ return 'Error'; }
}

function refreshDisplay(){
  displayEl.textContent = expression || '0';
  miniExprEl.textContent = '';
}

buttons.forEach(btn => {
  const val = btn.dataset.value;
  const action = btn.dataset.action;
  btn.addEventListener('click', ()=>{
    if (action === 'all-clear') { expression = ''; lastResultError = false; refreshDisplay(); return; }
    if (action === 'backspace') { expression = expression.slice(0,-1); refreshDisplay(); return; }
    if (btn.id === 'equals'){
      if (!expression){ displayEl.textContent = '0'; miniExprEl.textContent = ''; return; }
      const out = evaluateExpression(expression);
      miniExprEl.textContent = expression + ' =';
      if (out === 'Error'){
        displayEl.textContent = 'Error';
        expression = '';
        lastResultError = true;
      } else {
        expression = out;
        displayEl.textContent = expression || '0';
        lastResultError = false;
      }
      return;
    }
    if (lastResultError){ expression = ''; lastResultError = false; refreshDisplay(); }
    if (!val) return;
    if (val === '.'){
      const tokens = tokenize(expression);
      const last = tokens.length ? tokens[tokens.length-1] : '';
      if (last.includes('.')) return;
    }
    const lastChar = expression.slice(-1);
    if (isOperator(val)){
      if (expression === '' && val !== '-') return;
      if (isOperator(lastChar)) { expression = expression.slice(0,-1) + val; refreshDisplay(); return; }
    }
    expression += val;
    refreshDisplay();
  });
});

window.addEventListener('keydown', (e)=>{
  const key = e.key;
  if ((key >= '0' && key <= '9') || ['+','-','*','/','(',')','.','%'].includes(key)){
    document.querySelector(`button[data-value='${key}']`)?.click();
    e.preventDefault();
  } else if (key === 'Enter' || key === '='){
    document.getElementById('equals').click();
    e.preventDefault();
  } else if (key === 'Backspace'){ document.querySelector('[data-action="backspace"]').click(); e.preventDefault(); }
  else if (key.toLowerCase() === 'c'){ document.querySelector('[data-action="all-clear"]').click(); }
});

window.evaluateExpression = evaluateExpression;

refreshDisplay();
