/* Original, bilingual, practical applications for the existing Scripture library. */
(() => {
'use strict';
const actions={
'Joy':['Share one reason for joy with someone today.','오늘 기쁨을 주신 한 가지 일을 다른 사람과 나누어 보세요.'],
'Sorrow & Grief':['Reach out to one grieving person with a gentle message of care.','슬퍼하는 한 사람에게 따뜻한 위로의 메시지를 보내 보세요.'],
'Peace':['Set aside five quiet minutes to pray for peace in a situation that troubles you.','마음을 무겁게 하는 한 가지 상황을 놓고 5분간 평안을 구하며 기도하세요.'],
'Hope':['Write down one promise of God that gives you hope and keep it where you can see it.','소망을 주는 하나님의 약속 한 가지를 적어 눈에 잘 띄는 곳에 두세요.'],
'Fear':['Take one small, safe step toward a responsibility you have avoided because of fear.','두려움 때문에 미뤄 온 일에 안전하고 작은 한 걸음을 내디뎌 보세요.'],
'Anxiety & Worry':['Name one worry in prayer and entrust it to God today.','염려되는 한 가지 일을 구체적으로 기도하며 하나님께 맡겨 보세요.'],
'Loneliness':['Call or message one person you trust and make time to connect.','신뢰하는 한 사람에게 연락하여 이야기를 나누어 보세요.'],
'Anger':['Before responding to a frustrating situation, pause and choose one gentle sentence.','화가 나는 상황에서 잠시 멈추고 부드러운 말 한마디를 선택하세요.'],
'Gratitude':['Thank one person who has quietly blessed your life.','조용히 도움을 준 한 사람에게 감사의 마음을 전하세요.'],
'Guilt & Regret':['Confess one mistake to God and take one appropriate step to make it right.','한 가지 잘못을 하나님께 고백하고 바로잡기 위한 작은 행동을 실천하세요.'],
'Discouragement':['Complete one small task you have been postponing, asking God for strength.','하나님께 힘을 구하며 미루었던 작은 일 하나를 마무리하세요.'],
'Contentment & Satisfaction':['Name one blessing you already have instead of buying something unnecessary today.','오늘 불필요한 소비 대신 이미 받은 복 한 가지를 떠올리며 감사하세요.'],
'Depression & Discouragement':['Arrange a brief check-in with a trusted friend or support person today.','오늘 신뢰하는 친구나 도움을 줄 수 있는 사람과 잠시 이야기를 나누세요.'],
'Sleep & Insomnia':['Before bedtime, put aside distractions for five minutes of quiet prayer.','잠자리에 들기 전 방해되는 것을 내려놓고 5분간 조용히 기도하세요.'],
'Suffering & Trials':['Ask a trusted person for prayer or practical help with one hardship.','한 가지 어려움을 신뢰하는 사람에게 나누고 기도나 도움을 요청하세요.'],
'Illness & Sickness':['Offer one practical act of support to someone who is unwell.','몸이 아픈 한 사람에게 실제적인 도움 한 가지를 제공하세요.'],
'Caregiving & Support':['Offer a caregiver one specific, manageable form of help.','돌봄을 맡은 한 사람에게 감당할 수 있는 구체적인 도움을 제안하세요.'],
'Addiction & Recovery':['Contact a trusted recovery support person and ask for encouragement today.','회복을 돕는 신뢰할 만한 사람에게 연락해 격려를 요청하세요.'],
'Death & Dying':['Express love or appreciation to someone precious to you today.','오늘 소중한 한 사람에게 사랑이나 감사의 마음을 표현하세요.'],
'Grief & Funeral Comfort':['Send a thoughtful note to someone mourning a loss.','사랑하는 이를 잃은 한 사람에게 정성 어린 위로의 글을 보내세요.'],
'Forgiveness':['Pray for the strength to let go of resentment toward one person, while keeping appropriate boundaries.','필요한 경계를 지키면서 한 사람에 대한 원망을 내려놓을 힘을 달라고 기도하세요.'],
'Marriage & Family':['Listen attentively to one family member without interrupting.','가족 한 사람의 이야기를 끊지 않고 진심으로 들어 주세요.'],
'Relationship Conflict':['If it is safe, take one gentle step toward a respectful conversation.','안전한 상황이라면 존중하는 대화를 위한 부드러운 첫걸음을 내디디세요.'],
'Money & Financial Worry':['Review one planned expense and decide whether it reflects faithful stewardship.','예정된 지출 한 가지를 살펴보고 청지기 정신에 맞는지 생각해 보세요.'],
'Decision-Making & Wisdom':['Before making one decision, pause to pray and seek trustworthy counsel.','한 가지 결정을 내리기 전에 잠시 기도하고 신뢰할 만한 조언을 구하세요.'],
'Aging & Senior Life':['Share one lesson from your life or faith with a younger person.','삶이나 신앙에서 배운 한 가지 교훈을 젊은 사람에게 나누어 주세요.'],
'New Beginnings & Change':['Choose one small step toward a new responsibility or opportunity.','새로운 책임이나 기회를 향해 작은 한 걸음을 선택하세요.'],
'Faith & Trust':['Entrust one uncertain outcome to God and carry out your next responsible step.','불확실한 결과 한 가지를 하나님께 맡기고 자신이 해야 할 다음 일을 실천하세요.'],
'Love & Compassion':['Show one person kindness through a concrete act of service.','한 사람에게 구체적인 섬김의 행동으로 사랑을 보여 주세요.'],
'Prayer':['Set aside five minutes to pray sincerely for one other person.','다른 한 사람을 위해 5분간 진심으로 중보기도하세요.'],
'Grace & Mercy':['Respond to one small mistake of another person with patience and mercy.','다른 사람이 저지른 작은 실수 한 가지에 인내와 자비로 응답하세요.'],
'Salvation':['Tell God in prayer what the gift of salvation means to you today.','구원의 은혜가 오늘 자신에게 어떤 의미인지 하나님께 기도로 고백하세요.'],
'Obedience & Surrender':['Choose one clear instruction from Scripture and put it into practice today.','성경의 분명한 가르침 한 가지를 선택하여 오늘 실천하세요.'],
'The Holy Spirit':['In one difficult conversation today, ask the Holy Spirit to guide your words.','오늘 어려운 대화 한 번에서 성령님께 말을 인도해 달라고 구하세요.'],
'Worship & Praise':['Spend five minutes praising God for one aspect of His character.','하나님의 성품 한 가지를 묵상하며 5분간 찬양하세요.'],
'Evangelism & Witness':['If someone is receptive, share one encouraging truth about your faith with them.','상대방이 원한다면 신앙에서 받은 격려의 진리 한 가지를 나누세요.'],
'Heaven & Eternity':['Choose one act of generosity that reflects an eternal perspective.','영원한 관점을 드러내는 나눔의 행동 한 가지를 실천하세요.'],
'Strength':['Ask God for strength and complete one manageable responsibility today.','하나님께 힘을 구하고 감당할 수 있는 책임 한 가지를 오늘 마무리하세요.'],
"God's Presence":['Pause for a quiet moment today and acknowledge God’s presence with you.','오늘 잠시 멈추어 함께하시는 하나님의 임재를 기억하세요.'],
'Parenting & Children':['Encourage a child or grandchild with one sincere expression of love.','자녀나 손주에게 진심 어린 사랑의 말 한마디를 전하세요.'],
'Work & Calling':['Complete one ordinary task today with excellence and a servant’s heart.','오늘 일상적인 일 하나를 섬기는 마음으로 성실하게 마무리하세요.']
};
const data=window.LifeMomentSanctuaryDaily;
const byRef=new Map();
function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/\([^)]*\)/g,'').replace(/(\d)\s*(?:장|편)\s*(?=\d)/g,'$1:').replace(/(\d)\s*[장절편]/g,'$1').replace(/[–—−]/g,'-').replace(/[^a-z0-9가-힣:~-]/g,'').replace(/~/g,'-');}
function base(s){return norm(s).replace(/[-]\d+$/,'');}
for(const r of data?.entries||[]){for(const ref of r.slice(0,2)){const k=norm(ref);if(!byRef.has(k))byRef.set(k,r[2]);if(!byRef.has(base(ref)))byRef.set(base(ref),r[2]);}}
const themeAliases=new Map();
for(const [name,t] of Object.entries(data?.themes||{})){themeAliases.set(norm(name),name);themeAliases.set(norm(t[0]),name);}
for(const [alias,key] of Object.entries({'Sorrow':'Sorrow & Grief','슬픔':'Sorrow & Grief','Anxiety':'Anxiety & Worry','불안':'Anxiety & Worry','Guilt':'Guilt & Regret','Love':'Love & Compassion','사랑':'Love & Compassion'}))themeAliases.set(norm(alias),key);
const fallback=['Identify one way this passage can shape your next decision, and carry it out today.','이 말씀이 다음 선택에 어떤 영향을 주어야 하는지 한 가지를 정하고 오늘 실천하세요.'];
window.LifeMomentScriptureAction={
  action(refs,theme,isKo){
    let key=themeAliases.get(norm(theme))||Object.keys(actions).find(x=>norm(x)===norm(theme));
    if(!key){for(const ref of refs){const parsed=window.LifeMomentStudy?.parse(ref);const canonical=parsed?window.LifeMomentStudy.format(parsed):ref;key=byRef.get(norm(canonical))||byRef.get(base(canonical))||byRef.get(norm(ref))||byRef.get(base(ref));if(key)break;}}
    return (actions[key]||fallback)[isKo?1:0];
  }, themes:Object.keys(actions)
};
})();
