/* 結末分布の表を出す：bash tests/run.sh report [試行数] [戦略,...] */
{
  const n = +process.env.BOT_N || 150;
  const strats = (process.env.BOT_S || 'good,medium,casual,mixed,idle,sloppy,aidonly').split(',');
  for (const s of strats){
    console.log('== ' + s + '（各' + n + '回）');
    D.STAGES.forEach((st, si) => st.allies.forEach(k => {
      const r = summarize(si, k, s, n);
      const pc = v => String(Math.round(v / n * 100)).padStart(3) + '%';
      console.log('  s' + st.id + ' ' + D.ALLIES[k].name.padEnd(5, '　') + ' 統一' + pc(r.unify) + ' 滅亡' + pc(r.fall) + ' 時間切れ' + pc(r.timeout) +
        '  季数 p10/50/90 ' + [0.1, 0.5, 0.9].map(r.q).join('/') + '  ' + JSON.stringify(r.routes) + (r.rebel ? '  裏切り/独立' + r.rebel : ''));
    }));
  }
}
