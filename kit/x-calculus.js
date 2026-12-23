KH.init({
  id: 'calculus', name: 'Calculus', head: 'header.top', sub: 'Sec 4 · Chapters 11 to 16 Differentiation, Integration and Kinematics', tabSel: '#tabs', levSel: '#lv', btns: ['#chBtn', '#tyBtn'],
  own: { x: '#pxseg [data-v="x"]', p: '#pxseg [data-v="p"]' }
});
document.querySelector('.kright').appendChild(document.querySelector('.khead .overall'));
