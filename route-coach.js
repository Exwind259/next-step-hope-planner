/* Optional offline route suggestions for the planner. */
const routeCoach = (() => {
  const tasks = [
    [/追问|答辩|follow.up|q&a/i, ['回答追问','Answer questions'], ['随机抽一个追问，先口头回答，再核对是否答到了问题','Draw an unseen question, answer aloud, then check whether you answered it']],
    [/展示|口语|演讲|口头|presentation|speak|speech/i, ['口头展示','Give a talk'], ['脱稿讲一次开场，记下第一个卡顿处','Deliver the opening without notes and mark the first hesitation']],
    [/报告|论文|作文|写作|essay|report|writ/i, ['完成写作','Write a paper'], ['为一段正文写下论点和一条支持它的证据','Draft a claim and one piece of supporting evidence for one paragraph']],
    [/复习|考试|测验|quiz|exam|revise/i, ['复习备考','Study for a test'], ['闭卷做一道题，再核对最先出错的步骤','Solve one question from memory and check the first incorrect step']],
    [null, ['其他自定义目标','Other goal'], ['做出目标成果中最小的一个片段，并按原目标检查它','Produce one small part of the intended result and check it against the goal']]
  ];
  const blocks = [
    [/同伴|同学|伙伴|老师|partner|classmate|tutor/i,['缺少协助的人','Person unavailable'],
      ['独立试做，按标准自查','Work solo against a checklist'],['改为异步反馈','Get feedback asynchronously'],
      ['先独立完成一轮，不必等待对方。','You can complete a first attempt on your own.'],['把试做结果和一个具体问题发给能稍后回复的人。','Send the attempt and one specific question to someone who can reply later.']],
    [/时间|忙|分钟|time|busy|minute/i,['时间不足','Too little time'],
      ['分成多个短时段','Work in short bursts'],['先做最关键的一部分','Prioritize the essential part'],
      ['一次只做一个片段，时段结束时标记下次从哪里继续。','Do one fragment per session and mark where to resume.'],['先圈出影响完成标准最大的一项，把其余部分安排到下一时段。','Circle the item that matters most to the goal and schedule the rest for later.']],
    [/设备|场地|教室|电脑|room|equipment|laptop/i,['场地或设备不可用','Space or equipment unavailable'],
      ['用随身材料做低配置版本','Make a low-tech attempt'],['换到可用资源完成原任务','Use an alternative resource'],
      ['用纸笔或口述留下第一版，标记必须用原设备核对的部分。','Make a paper or spoken draft and mark what needs the original setup.'],['查找一处可用场地或备用设备，确认能完成同一项任务。','Find an available space or spare device and check it supports the same task.']],
    [null,['缺少实际机会','No opportunity to try'],
      ['按真实条件模拟一次','Simulate the real situation'],['争取一次小范围试做','Arrange a small trial'],
      ['写下真实场景的一条限制，并在模拟时保留它。','Choose one real-world constraint and keep it in the rehearsal.'],['向组织者提出一次小范围试做，写明希望完成的具体任务。','Ask the organizer for a small trial and specify the task you want to attempt.']]
  ];
  function select(id, rows, input, label, t) {
    const match = rows.findIndex(row => row[0]?.test(input));
    return '<label for="'+id+'">'+label+'</label><select id="'+id+'"><option value="">'+t('请选择','Choose one')+'</option>'+rows.map((r,i)=>'<option value="'+i+'" '+(i===match || (match<0 && rows===tasks && i===rows.length-1)?'selected':'')+'>'+t(...r[1])+'</option>').join('')+'</select>';
  }
  function panel(plan,t,esc) {
    return '<details class="tip"><summary>'+t('计划卡住了？帮我想两条路','Stuck? Help me find two routes')+'</summary><p>'+esc(plan.goal)+' · '+esc(plan.barrier)+'</p><div class="field">'+select('coach-task',tasks,plan.goal,t('我要练什么','My task'),t)+'</div><div class="field">'+select('coach-block',blocks,plan.barrier,t('主要缺少什么','Main obstacle'),t)+'</div><button type="button" class="chip" data-action="coach-preview">'+t('看看可行路线','Preview routes')+'</button><div id="coach-results" aria-live="polite"></div></details>';
  }
  function read(t) {
    const task=document.getElementById('coach-task').value;
    const block=document.getElementById('coach-block').value;
    if(task==='' || block==='')return null;
    const b=blocks[block], unit=t(...tasks[task][2]);
    return {routeA:t(...b[2]),firstA:unit,routeB:t(...b[3]),firstB:t(...b[5]),reason:t(...b[4])};
  }
  return {panel,read};
})();
