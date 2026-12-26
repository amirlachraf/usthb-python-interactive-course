/* Scientific Python lab — all mathematics is evaluated locally; no external service. */
(function () {
  'use strict';
  const langs=['fr','en','ar'];
  const T=(fr,en,ar)=>({fr,en,ar});
  const choose=(value,lang)=>typeof value==='string'?value:(value[lang]||value.en||value.fr);
  const text=T('Laboratoire interactif Python','Interactive Python laboratory','المخبر التفاعلي لبايثون');
  const common={
    subtitle:T('Modifiez les paramètres, observez les résultats et rapprochez la simulation du programme Python.','Change the parameters, observe the results and connect the simulation to Python code.','غيّر المعطيات، وراقب النتائج، واربط المحاكاة ببرنامج بايثون.'),
    parameters:T('Paramètres','Parameters','المعطيات'),
    results:T('Résultats calculés','Computed results','النتائج المحسوبة'),
    code:T('Programme Python correspondant','Corresponding Python program','برنامج بايثون الموافق'),
    concept:T('Notions Python','Python concepts','مفاهيم بايثون'),
    reset:T('Réinitialiser','Reset','استعادة القيم'),
    play:T('Animer les étapes','Animate steps','تحريك المراحل'),
    stop:T('Arrêter','Stop','إيقاف'),
    observations:T('À observer','What to observe','ما ينبغي ملاحظته'),
    plot:T('Graphique interactif','Interactive plot','المخطط التفاعلي'),
    noAngle:T('indéfini (résultante nulle)','undefined (zero resultant)','غير محدد (المحصلة معدومة)'),
    index:T('Indice','Index','رقم العنصر'),
    value:T('Valeur','Value','القيمة'),
    iteration:T('Itération','Iteration','التكرار'),
    exact:T('Valeur exacte','Exact value','القيمة الدقيقة'),
    approx:T('Approximation','Approximation','القيمة التقريبية'),
    error:T('Erreur absolue','Absolute error','الخطأ المطلق'),
    relative:T('Erreur relative','Relative error','الخطأ النسبي'),
    step:T('Pas numérique','Numerical step','الخطوة العددية'),
    mean:T('Moyenne','Mean','المتوسط'),
    median:T('Médiane','Median','الوسيط'),
    stdev:T('Écart type échantillonnal','Sample standard deviation','الانحراف المعياري للعينة'),
    inputs:T('Valeurs expérimentales (synthétiques)','Synthetic measurements','القياسات الاصطناعية'),
    theory:T('Valeur théorique','Theoretical value','القيمة النظرية'),
    codeHint:T('Le programme est régénéré pour les paramètres courants ; il utilise uniquement les bibliothèques standard.','The program is regenerated for the current parameters and uses only the standard library.','يُحدَّث البرنامج وفق المعطيات الحالية، ويستخدم المكتبة القياسية فقط.'),
    laminar:T('Laminaire','Laminar','صفحي'),
    transition:T('Transition','Transition','انتقالي'),
    turbulent:T('Turbulent','Turbulent','مضطرب')
  };
  const palette=['var(--teal,#168a9a)','var(--gold,#b36c17)','var(--red,#d14d59)','var(--lab-blue,#5688d0)'];
  const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const finite=x=>Number.isFinite(x);
  const f=(n,d=4)=>{
    if (!finite(n)) return '—';
    if (Math.abs(n)<1e-12) return '0';
    if (Math.abs(n)>=1e6||Math.abs(n)<.001) return n.toExponential(3);
    return Number(n.toFixed(d)).toString();
  };
  const py=n=>String(Number(n));
  const p=(id,label,min,max,step,value,unit='')=>({id,label,min,max,step,value,unit});
  const lin=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,fn(x)]});
  const line=(label,pts,color=0,options={})=>({label,pts,color,...options});
  const M=(label,value,unit='')=>({label,value,unit});
  const G=(x,y,series,opts={})=>({x,y,series,...opts});
  const labs=[
    {
      id:'sum',
      title:T('Boucle et accumulation','Loop and accumulation','الحلقة والتراكم'),
      concept:T('for · range() · variables · +=','for · range() · variables · +=','for · range() · المتغيرات · +='),
      desc:T('Une suite de charges ou de mesures évolue avec un incrément constant. L’algorithme additionne chaque terme dans une boucle.','A sequence of loads or measurements changes by a constant increment. The algorithm adds each term in a loop.','تتغير مجموعة من الأحمال أو القياسات بمقدار ثابت في كل خطوة، وتجمع الخوارزمية كل حد داخل حلقة.'),
      params:[
        p('n',T('Nombre de termes','Number of terms','عدد الحدود'),1,25,1,10),
        p('a',T('Premier terme','First term','الحد الأول'),-10,10,1,3),
        p('d',T('Incrément','Increment','الفرق الثابت'),-4,4,1,2)
      ], animate:'n',
      compute({n,a,d}){
        let total=0;const pts=[[0,0]], terms=[];
        for(let i=0;i<n;i++){const term=a+i*d;terms.push(i+1);total+=term;pts.push([i+1,total])}
        const exact=n*(2*a+(n-1)*d)/2;
        return {metrics:[M(T('Somme accumulée','Accumulated sum','المجموع التراكمي'),total),M(common.exact,exact),M(T('Dernier terme','Last term','الحد الأخير'),a+(n-1)*d)],
          chart:G(T('Nombre de termes additionnés','Terms added','عدد الحدود المجموعة'),T('Somme cumulée','Cumulative sum','المجموع التراكمي'),[line(T('Accumulation','Accumulation','التراكم'),pts,0,{dots:true})],{zero:true}),
          note:T('À l’indice 0, le total vaut zéro. Un incrément négatif peut rendre la somme non monotone ; la formule fermée et la boucle doivent donner le même résultat.','At index 0, the total is zero. A negative increment can make the sum non-monotonic; the closed-form expression and the loop must agree.','عند الفهرس 0 يكون المجموع صفراً. إذا كان الفرق سالباً فقد لا يكون المجموع رتيباً؛ يجب أن تتفق الصيغة المغلقة مع نتيجة الحلقة.'),
          code:`n, a, d = ${n}, ${py(a)}, ${py(d)}\ntotal = 0\nfor i in range(n):\n    total += a + i * d\nexact = n * (2*a + (n-1)*d) / 2\nprint(total, exact)`,
          raw:{total,exact}
        };
      }
    },
    {
      id:'vectors',
      title:T('Composition des forces planes','Planar force addition','تركيب القوى المستوية'),
      concept:T('math · sin() · cos() · hypot() · atan2()','math · sin() · cos() · hypot() · atan2()','math · sin() · cos() · hypot() · atan2()'),
      desc:T('Deux forces concourantes dans le plan. Décomposez-les dans un repère cartésien ; les angles positifs sont comptés dans le sens trigonométrique.','Two concurrent forces in a plane. Resolve them into Cartesian components; positive angles are counterclockwise.','قوتان متلاقيتان في المستوى. حلّلهما إلى مركبات في معلم ديكارتي، مع اعتبار الزوايا الموجبة عكس عقارب الساعة.'),
      params:[
        p('a',T('Intensité F₁','Magnitude F₁','شدة F₁'),0,200,5,100,'N'),
        p('alpha',T('Angle θ₁','Angle θ₁','زاوية θ₁'),-180,180,5,30,'°'),
        p('b',T('Intensité F₂','Magnitude F₂','شدة F₂'),0,200,5,80,'N'),
        p('beta',T('Angle θ₂','Angle θ₂','زاوية θ₂'),-180,180,5,120,'°')
      ],
      compute({a,alpha,b,beta},lang){
        const r=Math.PI/180, x1=a*Math.cos(alpha*r),y1=a*Math.sin(alpha*r), x2=b*Math.cos(beta*r),y2=b*Math.sin(beta*r),x=x1+x2,y=y1+y2,mag=Math.hypot(x,y),angle=mag<1e-9?null:Math.atan2(y,x)/r,lim=Math.max(20, Math.abs(x),Math.abs(y),a,b)*1.25;
        return {metrics:[M('Rₓ',x,'N'),M('Rᵧ',y,'N'),M('‖R‖',mag,'N'),M('θᵣ',angle===null?choose(common.noAngle,lang):angle,angle===null?'':'°')],
          chart:G('Fₓ (N)','Fᵧ (N)',[line('F₁',[[0,0],[x1,y1]],0,{arrow:true}),line('F₂',[[x1,y1],[x,y]],1,{arrow:true}),line('R',[[0,0],[x,y]],2,{arrow:true}),line(T('F₂ à l’origine','F₂ at the origin','F₂ عند المبدأ'),[[0,0],[x2,y2]],1,{dash:true})],{xrange:[-lim,lim],yrange:[-lim,lim],equal:true,zero:true}),
          note:T('Le vecteur F₂ est translaté à la pointe de F₁ pour illustrer l’addition. C’est une composition vectorielle, pas un schéma de corps libre. Lorsque la résultante est nulle, sa direction est indéfinie.','F₂ is translated to the tip of F₁ to illustrate addition. This is vector addition, not a free-body diagram. The direction of a zero resultant is undefined.','يُنقل الشعاع F₂ إلى نهاية F₁ لتوضيح الجمع الشعاعي؛ وليس هذا مخطط جسم حر. يكون اتجاه المحصلة غير محدد إذا انعدمت.'),
          code:`from math import radians, cos, sin, hypot, atan2, degrees\nF1, theta1 = ${py(a)}, radians(${py(alpha)})\nF2, theta2 = ${py(b)}, radians(${py(beta)})\nRx = F1*cos(theta1) + F2*cos(theta2)\nRy = F1*sin(theta1) + F2*sin(theta2)\nR = hypot(Rx, Ry)\nangle = degrees(atan2(Ry, Rx)) if R > 1e-9 else None\nprint(Rx, Ry, R, angle)`,
          raw:{x,y,mag,angle}
        };
      }
    },
    {
      id:'bisect',
      title:T('Résolution par dichotomie','Bisection root solver','حل المعادلة بطريقة التنصيف'),
      concept:T('while/for · if · intervalles · fonctions','while/for · if · intervals · functions','while/for · if · المجالات · الدوال'),
      desc:T('Cherchez la racine positive de f(x) = x² − A. À chaque itération, l’intervalle qui contient la racine est divisé en deux.','Find the positive root of f(x) = x² − A. At each iteration, halve the bracket that contains the root.','ابحث عن الجذر الموجب للدالة f(x) = x² − A. يقسم البرنامج في كل تكرار المجال الذي يحتوي على الجذر إلى نصفين.'),
      params:[p('a',T('Paramètre A','Parameter A','المعامل A'),1,16,.25,7),p('n',T('Nombre d’itérations','Iteration count','عدد التكرارات'),1,25,1,5)],animate:'n',
      compute({a,n}){
        let lo=0,hi=5;const pts=[[0,5]];
        for(let i=0;i<n;i++){let mid=(lo+hi)/2;if(mid*mid<=a)lo=mid;else hi=mid;pts.push([i+1,hi-lo])}
        const mid=(lo+hi)/2,exact=Math.sqrt(a);
        return {metrics:[M(common.approx,mid),M(common.exact,exact),M(common.error,Math.abs(mid-exact)),M(T('Largeur de l’intervalle','Bracket width','عرض المجال'),hi-lo),M('f(x)',mid*mid-a)],
          chart:G('x','f(x)',[line('f(x)',lin(0,5,120,x=>x*x-a),0),line('f(x) = 0',[[0,0],[5,0]],3,{dash:true}),line(T('Racine exacte','Exact root','الجذر الدقيق'),[[exact,0]],1,{dots:true}),line(T('Estimation','Estimate','التقريب'),[[mid,mid*mid-a]],2,{dots:true})],{xrange:[0,5],bands:[{from:lo,to:hi,color:1}],zero:true}),
          extra:G(common.iteration,T('Largeur de l’intervalle','Bracket width','عرض المجال'),[line(T('Longueur après chaque itération','Width after each iteration','العرض بعد كل تكرار'),pts,1,{dots:true})],{zero:true}),
          note:T('L’intervalle initial [0, 5] contient toujours la racine pour A ∈ [1,16]. Sa largeur est divisée par deux à chaque étape ; après n itérations, elle vaut 5/2ⁿ. L’erreur du milieu est au plus la moitié de cette largeur.','The initial bracket [0, 5] always contains the root for A ∈ [1,16]. Its width halves at every step; after n iterations it is 5/2ⁿ. The midpoint error is at most half this width.','يحتوي المجال الأولي [0, 5] دائماً على الجذر عندما تكون A بين 1 و16. ينخفض عرضه إلى النصف في كل مرحلة ويصبح بعد n تكراراً 5/2ⁿ. لا يتجاوز خطأ نقطة الوسط نصف هذا العرض.'),
          code:`from math import sqrt\nA, n = ${py(a)}, ${n}\na, b = 0.0, 5.0\nfor _ in range(n):\n    m = (a+b)/2\n    if m*m <= A:\n        a = m\n    else:\n        b = m\nx = (a+b)/2\nprint(x, sqrt(A), b-a)`,
          raw:{lo,hi,mid,exact}
        };
      }
    },
    {
      id:'integrate',
      title:T('Intégration par les trapèzes','Trapezoidal integration','التكامل بطريقة شبه المنحرف'),
      concept:T('range() · fonctions · sommes · approximation','range() · functions · sums · approximation','range() · الدوال · المجاميع · التقريب'),
      desc:T('Approchez l’intégrale de f(x) = x² entre 0 et L. Chaque sous-intervalle est remplacé par un trapèze dont les hauteurs sont les valeurs de la fonction aux extrémités.','Approximate the integral of f(x) = x² from 0 to L. Replace each subinterval with a trapezoid whose heights are the endpoint function values.','قرّب تكامل f(x) = x² من 0 إلى L. يمثّل كل مجال جزئي شبه منحرف ارتفاعاه قيمتا الدالة عند طرفيه.'),
      params:[p('L',T('Borne supérieure L','Upper bound L','الحد العلوي L'),.5,4,.25,2),p('n',T('Nombre de trapèzes','Number of trapezoids','عدد أشباه المنحرف'),1,40,1,5)],animate:'n',
      compute({L,n}){
        const h=L/n,nodes=lin(0,L,n,x=>x*x),sum=h*(.5*nodes[0][1]+nodes.slice(1,-1).reduce((a,x)=>a+x[1],0)+.5*nodes[n][1]),exact=L**3/3,err=Math.abs(sum-exact),areas=nodes.slice(0,-1).map((a,i)=>[[a[0],0],a,nodes[i+1],[nodes[i+1][0],0]]);
        return {metrics:[M(common.approx,sum),M(common.exact,exact),M(common.error,err),M(common.relative,100*err/exact,'%'),M(common.step,h)],
          chart:G('x','f(x)',[line('f(x) = x²',lin(0,L,120,x=>x*x),0),line(T('Interpolation linéaire','Linear interpolation','الاستيفاء الخطي'),nodes,1,{dots:n<=12})],{xrange:[0,L],yrange:[0,L*L*1.08],areas}),
          note:T('Pour une fonction convexe comme x², la méthode des trapèzes surestime l’intégrale. Lorsque n double, l’erreur de cet exemple est divisée par quatre.','For a convex function such as x², the trapezoidal method overestimates the integral. When n doubles, the error of this example is divided by four.','بالنسبة إلى دالة محدّبة مثل x²، تعطي طريقة شبه المنحرف قيمة أكبر من التكامل الدقيق. عند مضاعفة n ينخفض خطأ هذا المثال إلى ربعه.'),
          code:`L, n = ${py(L)}, ${n}\nh = L/n\ndef f(x):\n    return x*x\nA = h * ((f(0)+f(L))/2 + sum(f(i*h) for i in range(1,n)))\nexact = L**3/3\nprint(A, exact, abs(A-exact))`,
          raw:{sum,exact,err}
        };
      }
    },
    {
      id:'cooling',
      title:T('Refroidissement : méthode d’Euler','Cooling: Euler method','التبريد بطريقة أويلر'),
      concept:T('boucles · listes · équations différentielles','loops · lists · differential equations','الحلقات · القوائم · المعادلات التفاضلية'),
      desc:T('Modèle thermique concentré : dT/dt = −k(T − Tₐ), avec température ambiante constante et coefficient k constant. Comparez le schéma d’Euler explicite à la solution analytique.','Lumped thermal model: dT/dt = −k(T − Tₐ), with constant ambient temperature and k. Compare explicit Euler with the analytical solution.','نموذج حراري ذو سعة مركزة: dT/dt = −k(T − Tₐ)، بافتراض ثبات درجة حرارة الوسط ومعامل التبريد k. قارن طريقة أويلر الصريحة بالحل التحليلي.'),
      params:[
        p('T0',T('Température initiale T₀','Initial temperature T₀','درجة الحرارة الابتدائية T₀'),40,100,2,80,'°C'),
        p('Ta',T('Température ambiante Tₐ','Ambient temperature Tₐ','درجة حرارة الوسط Tₐ'),0,35,1,20,'°C'),
        p('k',T('Coefficient de refroidissement k','Cooling coefficient k','معامل التبريد k'),.02,.18,.01,.08,'min⁻¹'),
        p('n',T('Nombre de pas en 20 min','Steps in 20 min','عدد الخطوات خلال 20 دقيقة'),4,100,1,10)
      ],animate:'n',
      compute({T0,Ta,k,n}){
        const horizon=20,h=horizon/n;let temp=T0;const pts=[[0,T0]],exactFn=t=>Ta+(T0-Ta)*Math.exp(-k*t);
        for(let i=1;i<=n;i++){temp-=h*k*(temp-Ta);pts.push([i*h,temp])}
        const exact=exactFn(horizon);
        return {metrics:[M(T('Euler à 20 min','Euler at 20 min','أويلر عند 20 دقيقة'),temp,'°C'),M(T('Solution exacte à 20 min','Exact solution at 20 min','الحل الدقيق عند 20 دقيقة'),exact,'°C'),M(common.error,Math.abs(temp-exact),'°C'),M(common.step,h,'min'),M('k Δt',k*h)],
          chart:G(T('Temps (min)','Time (min)','الزمن (دقيقة)'),'T (°C)',[line(T('Solution analytique','Analytical solution','الحل التحليلي'),lin(0,horizon,160,exactFn),0),line(T('Euler explicite','Explicit Euler','أويلر الصريحة'),pts,1,{dots:n<=25}),line('Tₐ',[[0,Ta],[horizon,Ta]],3,{dash:true})],{xrange:[0,horizon]}),
          note:T('Le produit kΔt est inférieur à 1 dans cette configuration : la température numérique décroît sans dépasser Tₐ. Des pas plus petits améliorent normalement la précision d’Euler, méthode d’ordre un. Ce modèle ne décrit pas les gradients internes de température.','Here kΔt is below 1: the numerical temperature decreases without crossing Tₐ. Smaller steps normally improve first-order Euler accuracy. This model does not capture internal temperature gradients.','في هذا المجال يبقى حاصل kΔt أقل من 1، فتنخفض درجة الحرارة العددية دون تجاوز Tₐ. يؤدي تصغير الخطوة عادة إلى تحسين دقة أويلر من الرتبة الأولى. لا يصف هذا النموذج التدرجات الحرارية الداخلية.'),
          code:`from math import exp\nT0, Ta, k = ${py(T0)}, ${py(Ta)}, ${py(k)}\nn = ${n}\ndt = 20/n\nT = T0\nfor i in range(n):\n    T -= dt*k*(T-Ta)\nexact = Ta + (T0-Ta)*exp(-20*k)\nprint(T, exact, abs(T-exact))`,
          raw:{temp,exact,h}
        };
      }
    },
    {
      id:'derivative',
      title:T('Dérivée : différences finies','Derivative: finite differences','المشتقة بالفروق المنتهية'),
      concept:T('math · expressions · erreurs numériques','math · expressions · numerical errors','math · التعابير · الأخطاء العددية'),
      desc:T('Estimez la dérivée de sin(x) en x₀ avec une différence avant et une différence centrée. Comparez avec cos(x₀), la dérivée exacte ; les angles sont en radians.','Estimate the derivative of sin(x) at x₀ with forward and central differences. Compare with cos(x₀), the exact derivative; angles are in radians.','قدّر مشتقة sin(x) عند x₀ باستعمال الفرق الأمامي والفرق المركزي. قارن مع cos(x₀)، وهي المشتقة الدقيقة؛ تقاس الزوايا بالراديان.'),
      params:[p('x0',T('Point x₀','Point x₀','النقطة x₀'),.2,2.8,.1,1,'rad'),p('h',T('Pas h','Step h','الخطوة h'),.005,.8,.005,.25,'rad')],
      compute({x0,h}){
        const y=Math.sin(x0),exact=Math.cos(x0),forward=(Math.sin(x0+h)-y)/h,central=(Math.sin(x0+h)-Math.sin(x0-h))/(2*h),r=Math.max(.55,h*1.5),xrange=[x0-r,x0+r];
        return {metrics:[M(T('Différence avant','Forward difference','الفرق الأمامي'),forward),M(T('Différence centrée','Central difference','الفرق المركزي'),central),M(common.exact,exact),M(T('Erreur avant','Forward error','خطأ الفرق الأمامي'),Math.abs(forward-exact)),M(T('Erreur centrée','Central error','خطأ الفرق المركزي'),Math.abs(central-exact))],
          chart:G('x (rad)','f(x)',[line('sin(x)',lin(xrange[0],xrange[1],100,Math.sin),0),line(T('Tangente exacte','Exact tangent','المماس الدقيق'),lin(x0-r*.7,x0+r*.7,1,x=>y+exact*(x-x0)),3,{dash:true}),line(T('Sécante avant','Forward secant','القاطع الأمامي'),[[x0,y],[x0+h,Math.sin(x0+h)]],1,{dots:true}),line(T('Sécante centrée','Central secant','القاطع المركزي'),[[x0-h,Math.sin(x0-h)],[x0+h,Math.sin(x0+h)]],2,{dots:true})],{xrange}),
          note:T('La différence avant est d’ordre un en h ; la formule centrée est d’ordre deux pour une fonction suffisamment régulière. À des pas extrêmement petits, les erreurs d’arrondi peuvent changer cette tendance.','The forward difference is first order in h; the central formula is second order for a sufficiently smooth function. At extremely small steps, rounding errors may change this trend.','الفرق الأمامي من الرتبة الأولى بالنسبة إلى h، والمركزي من الرتبة الثانية للدوال ذات الانتظام الكافي. قد تغير أخطاء التقريب هذه النتيجة عندما تكون الخطوة متناهية الصغر.'),
          code:`from math import sin, cos\nx, h = ${py(x0)}, ${py(h)}\nforward = (sin(x+h)-sin(x))/h\ncentral = (sin(x+h)-sin(x-h))/(2*h)\nexact = cos(x)\nprint(forward, central, exact)\nprint(abs(forward-exact), abs(central-exact))`,
          raw:{forward,central,exact}
        };
      }
    },
    {
      id:'statistics',
      title:T('Analyse de mesures et dispersion','Measurement statistics and spread','تحليل القياسات والتشتت'),
      concept:T('listes · statistics · moyenne · écart type','lists · statistics · mean · standard deviation','القوائم · statistics · المتوسط · الانحراف المعياري'),
      desc:T('Construisez un échantillon déterministe de 12 mesures de température. Modifiez la dispersion et la dernière mesure pour observer l’effet d’une valeur atypique.','Construct a deterministic sample of 12 temperature readings. Adjust the spread and the last reading to observe the effect of an unusual value.','كوّن عينة اصطناعية ثابتة النمط من 12 قياساً لدرجة الحرارة. تحكم في التشتت والقياس الأخير لرؤية أثر القيمة الشاذة.'),
      params:[p('base',T('Niveau de référence','Reference level','القيمة المرجعية'),20,80,1,50,'°C'),p('spread',T('Amplitude de variation','Variation amplitude','سعة التغير'),0,5,.25,2,'°C'),p('outlier',T('Écart ajouté au dernier point','Offset added to last sample','الإزاحة المضافة إلى القياس الأخير'),-20,20,1,0,'°C')],
      compute({base,spread,outlier}){
        const pattern=[-.8,.4,1,-.4,.7,-.2,-1,.1,.3,-.6,.5,0],data=pattern.map((v,i)=>base+spread*v+(i===pattern.length-1?outlier:0)),n=data.length,mean=data.reduce((s,x)=>s+x,0)/n,sorted=[...data].sort((a,b)=>a-b),median=(sorted[n/2-1]+sorted[n/2])/2,sd=Math.sqrt(data.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)),pts=data.map((v,i)=>[i+1,v]);
        return {metrics:[M(common.mean,mean,'°C'),M(common.median,median,'°C'),M(common.stdev,sd,'°C'),M(T('Étendue max − min','Range max − min','المدى (الأكبر − الأصغر)'),Math.max(...data)-Math.min(...data),'°C')],
          chart:G(T('Mesure','Reading','القياس'),'T (°C)',[line(common.inputs,pts,0,{dots:true,scatter:true}),line(common.mean,[[1,mean],[n,mean]],1,{dash:true}),line(common.median,[[1,median],[n,median]],2,{dash:true})],{xrange:[1,n]}),
          note:T('La moyenne et l’écart type sont sensibles aux valeurs atypiques. La médiane est plus robuste. Ici l’écart type est celui d’un échantillon (division par n−1) ; ces données synthétiques ne prouvent pas une loi de probabilité.','The mean and standard deviation are sensitive to unusual values. The median is more robust. This is the sample standard deviation (division by n−1); the synthetic data do not establish a probability distribution.','يتأثر المتوسط والانحراف المعياري بالقيم الشاذة، بينما يكون الوسيط أكثر متانة. الانحراف المعياري هنا لعينة (القسمة على n−1)، ولا تثبت هذه البيانات الاصطناعية قانون توزيع احتمالي.'),
          code:`from statistics import mean, median, stdev\nbase, spread, offset = ${py(base)}, ${py(spread)}, ${py(outlier)}\npattern = [-.8,.4,1,-.4,.7,-.2,-1,.1,.3,-.6,.5,0]\nvalues = [base+spread*p for p in pattern]\nvalues[-1] += offset\nprint(mean(values), median(values), stdev(values))`,
          raw:{data,mean,median,sd}
        };
      }
    },
    {
      id:'reynolds',
      title:T('Régime d’écoulement en conduite','Pipe-flow regime','نظام الجريان داخل الأنابيب'),
      concept:T('fonctions · conversions SI · if/elif/else','functions · SI conversions · if/elif/else','الدوال · تحويل وحدات SI · if/elif/else'),
      desc:T('Cas indicatif d’eau proche de 20 °C dans une conduite circulaire. Calculez Re = ρUD/μ et le débit volumique Q = UπD²/4 à partir de la vitesse moyenne U.','Illustrative case of water near 20 °C in a circular pipe. Compute Re = ρUD/μ and volume flow Q = UπD²/4 from the mean velocity U.','حالة تقريبية للماء في درجة حرارة تقارب 20 °C داخل أنبوب دائري. احسب عدد رينولدز Re = ρUD/μ والتدفق الحجمي Q = UπD²/4 انطلاقاً من السرعة المتوسطة U.'),
      params:[p('D',T('Diamètre intérieur','Inner diameter','القطر الداخلي'),2,50,1,10,'mm'),p('U',T('Vitesse moyenne','Mean velocity','السرعة المتوسطة'),.01,3,.01,.2,'m/s')],
      compute({D,U},lang){
        const d=D*.001,rho=998,mu=.001,coef=rho*d/mu,Re=coef*U,Q=U*Math.PI*d*d/4,regime=Re<2300?common.laminar:Re<4000?common.transition:common.turbulent,xmax=3,ymax=Math.max(coef*xmax,4000)*1.06;
        return {metrics:[M(T('Nombre de Reynolds','Reynolds number','عدد رينولدز'),Re),M(T('Débit volumique','Volume flow','التدفق الحجمي'),Q*1000,'L/s'),M(T('Régime indicatif','Indicative regime','نظام الجريان التقريبي'),choose(regime,lang)),M(T('Vitesse critique Re = 2300','Velocity at Re = 2300','سرعة Re = 2300'),2300/coef,'m/s')],
          chart:G('U (m/s)','Re',[line('Re(U)',[[0,0],[xmax,coef*xmax]],0),line('Re = 2300',[[0,2300],[xmax,2300]],1,{dash:true}),line('Re = 4000',[[0,4000],[xmax,4000]],2,{dash:true}),line(T('Point choisi','Selected point','النقطة المختارة'),[[U,Re]],3,{dots:true})],{xrange:[0,xmax],yrange:[0,ymax],horizontalBands:[{from:0,to:2300,color:0},{from:2300,to:4000,color:1},{from:4000,to:ymax,color:2}]}),
          note:T('Pour une conduite circulaire, on utilise ici les seuils indicatifs Re < 2300 et Re ≥ 4000. La zone intermédiaire est transitoire ; l’état réel dépend aussi des perturbations, de la rugosité et des conditions d’entrée. Ce modèle n’est pas un calcul de perte de charge.','For a circular pipe, use the approximate thresholds Re < 2300 and Re ≥ 4000. The intermediate region is transitional; actual behavior also depends on disturbances, roughness and inlet conditions. This model does not calculate pressure drop.','للأنبوب الدائري تُستخدم هنا الحدود التقريبية Re < 2300 و Re ≥ 4000. المنطقة بينهما انتقالية، ويعتمد النظام الحقيقي كذلك على الاضطرابات وخشونة السطح وشروط الدخول. لا يحسب هذا النموذج فقد الضغط.'),
          code:`from math import pi\nrho, mu = 998.0, 0.001  # kg/m³, Pa·s\nD = ${py(D)} / 1000  # m\nU = ${py(U)}  # m/s\nRe = rho*U*D/mu\nQ = U*pi*D**2/4\nif Re < 2300:\n    regime = 'laminar'\nelif Re < 4000:\n    regime = 'transition'\nelse:\n    regime = 'turbulent'\nprint(Re, 1000*Q, regime)`,
          raw:{Re,Q}
        };
      }
    }
  ];
  // Interactive state traces. IDs are diagram labels, not CPython addresses.
  const traceLabels={
    step:T('Étape exécutée','Executed step','المرحلة المنفّذة'),
    frames:T('Noms, références et expressions observées','Names, references and observed expressions','الأسماء والمراجع والتعابير المرصودة'),
    objects:T('Objets référencés','Referenced objects','الكائنات المشار إليها'),
    output:T('Sortie console','Console output','مخرجات وحدة التحكم'),
    empty:T('Aucune valeur affichée','No displayed value','لا توجد قيمة معروضة'),
    notStarted:T('Avant exécution','Before execution','قبل التنفيذ'),
    done:T('Terminé','Finished','تم التنفيذ'),
    statement:T('Instruction exécutée','Executed statement','التعليمة المنفّذة'),
    symbolic:T('A, B, C… sont des identifiants pédagogiques d’objets, pas des adresses mémoire.','A, B, C… are teaching labels for objects, not memory addresses.','تمثّل A وB وC معرّفات تعليمية للكائنات وليست عناوين الذاكرة.'),
    prev:T('Précédente','Previous','السابق'),
    next:T('Suivante','Next','التالي'),
    module:T('Module (global)','Module (global)','الوحدة (النطاق العام)'),
    local:T('Appel local','Local call','الاستدعاء المحلي'),
    stack:T('Pile d’appels','Call stack','مكدس الاستدعاءات'),
    index:T('Ligne','Line','السطر'),
    type:T('Type','Type','النوع'),
    status:T('État','State','الحالة')
  };
  const globalFrame=bindings=>({name:traceLabels.module,bindings});
  const localFrame=(name,bindings)=>({name,bindings});
  const obj=(id,type,value)=>({id,type,value:String(value)});
  const frame=(line,frames=[],objects=[],output=[],note=null)=>({line,frames,objects,output,note});
  const stepParam=(max)=>p('step',traceLabels.step,0,max,1,0);
  function traced(code,steps,step,note){
    const current=steps[step]||steps[steps.length-1];
    return {
      metrics:[M(traceLabels.step,step+'/'+(steps.length-1)),M(traceLabels.index,current.line===null?'—':current.line),M(traceLabels.output,current.output.length?current.output.join(' · '):'—')],
      trace:{code,steps,step,current},
      note:current.note||note,
      code:code.join('\n'),
      raw:{step,current}
    };
  }
  const traceLabs=[
    {
      id:'names',title:T('Noms, valeurs et références','Names, values and references','الأسماء والقيم والمراجع'),
      concept:T('affectation · réaffectation · int · immutabilité','assignment · rebinding · int · immutability','الإسناد · إعادة الربط · int · عدم قابلية التغيير'),
      desc:T('Exécutez chaque instruction pour distinguer le nom, sa référence et la valeur de l’objet.','Execute each statement to distinguish a name, its reference and the object’s value.','نفّذ التعليمات بالتتابع للتمييز بين الاسم ومرجعه وقيمة الكائن.'),
      params:[p('x',T('Valeur initiale','Initial value','القيمة الابتدائية'),1,20,1,4),p('d',T('Incrément','Increment','الزيادة'),1,10,1,3),stepParam(5)],animate:'step',
      compute({x,d,step}){
        const code=['x = '+x,'y = x','x = x + '+d,'print(x, y)','del y'];
        const A=obj('A','int',x),B=obj('B','int',x+d);
        const steps=[frame(null),frame(1,[globalFrame({x:'A'})],[A]),frame(2,[globalFrame({x:'A',y:'A'})],[A]),frame(3,[globalFrame({x:'B',y:'A'})],[A,B]),frame(4,[globalFrame({x:'B',y:'A'})],[A,B],[x+d+' '+x]),frame(5,[globalFrame({x:'B'})],[B],[x+d+' '+x])];
        return traced(code,steps,step,T('Les entiers sont immuables : x = x + d réaffecte x, sans modifier l’objet auquel y est lié. del retire le nom ; la libération mémoire dépend de l’implémentation.','Integers are immutable: x = x + d rebinds x without changing the object y names. del removes the name; memory reclamation is implementation-dependent.','الأعداد الصحيحة غير قابلة للتغيير؛ إعادة إسناد x لا تعدّل الكائن الذي يشير إليه y. تحذف del الاسم، أما تحرير الذاكرة فيعتمد على التنفيذ.'));
      }
    },
    {
      id:'alias',title:T('Listes : référence ou copie ?','Lists: reference or copy?','القوائم: مرجع أم نسخة؟'),
      concept:T('list · alias · append() · copy() · is','list · alias · append() · copy() · is','list · الأسماء المستعارة · append() · copy() · is'),
      desc:T('Comparez une affectation de liste avec sa copie. Observez pourquoi une mutation peut affecter deux noms.','Compare assigning a list with copying it. See why a mutation can affect two names.','قارن إسناد القائمة بنسخها، ولاحظ لماذا قد يؤثر تعديل كائن واحد في اسمين.'),
      params:[p('v',T('Valeur ajoutée','Appended value','القيمة المضافة'),0,20,1,3),stepParam(6)],animate:'step',
      compute({v,step}){
        const code=['data = [1, 2]','alias = data','alias.append('+v+')','clone = data.copy()','clone.append(99)','print(data is alias, data is clone)'];
        const list=x=>'['+x.join(', ')+']',A=obj('A','list','[1, 2]'),B=obj('A','list',list([1,2,v])),C=obj('B','list',list([1,2,v])),D=obj('B','list',list([1,2,v,99]));
        const steps=[frame(null),frame(1,[globalFrame({data:'A'})],[A]),frame(2,[globalFrame({data:'A',alias:'A'})],[A]),frame(3,[globalFrame({data:'A',alias:'A'})],[B]),frame(4,[globalFrame({data:'A',alias:'A',clone:'B'})],[B,C]),frame(5,[globalFrame({data:'A',alias:'A',clone:'B'})],[B,D]),frame(6,[globalFrame({data:'A',alias:'A',clone:'B'})],[B,D],['True False'])];
        return traced(code,steps,step,T('append modifie la liste ; data et alias partagent A. copy crée une nouvelle liste extérieure B. Les éléments sont ici des entiers immuables.','append mutates the list; data and alias share A. copy creates a new outer list B. The elements here are immutable integers.','تعدّل append القائمة؛ يشترك data وalias في A. تنشئ copy قائمة خارجية جديدة B. عناصر المثال أعداد صحيحة غير قابلة للتغيير.'));
      }
    },
    {
      id:'nested',title:T('Copie superficielle et profonde','Shallow and deep copy','النسخ السطحي والعميق'),
      concept:T('list[list] · copy() · deepcopy()','list[list] · copy() · deepcopy()','list[list] · copy() · deepcopy()'),
      desc:T('Une matrice contient des références à des lignes. Tracez la structure interne avant et après modification.','A matrix contains references to rows. Trace its internal structure before and after mutation.','تحتوي المصفوفة مراجع إلى صفوف. تتبع بنيتها الداخلية قبل التعديل وبعده.'),
      params:[p('v',T('Nouvelle valeur','New value','القيمة الجديدة'),2,20,1,7),stepParam(6)],animate:'step',
      compute({v,step}){
        const code=['from copy import deepcopy','m = [[0, 0], [1, 1]]','s = m.copy()','d = deepcopy(m)','m[0][0] = '+v,'print(m, s, d)'];
        const base=[obj('A','list','[R1, R2]'),obj('R1','list','[0, 0]'),obj('R2','list','[1, 1]')],shallow=[...base,obj('B','list','[R1, R2]')],deep=[...shallow,obj('C','list','[R3, R4]'),obj('R3','list','[0, 0]'),obj('R4','list','[1, 1]')],changed=deep.map(o=>o.id==='R1'?obj('R1','list','['+v+', 0]'):o);
        const steps=[frame(null),frame(1,[globalFrame({deepcopy:'function'})]),frame(2,[globalFrame({deepcopy:'function',m:'A'})],base),frame(3,[globalFrame({deepcopy:'function',m:'A',s:'B'})],shallow),frame(4,[globalFrame({deepcopy:'function',m:'A',s:'B',d:'C'})],deep),frame(5,[globalFrame({deepcopy:'function',m:'A',s:'B',d:'C'})],changed),frame(6,[globalFrame({deepcopy:'function',m:'A',s:'B',d:'C'})],changed,['[['+v+', 0], [1, 1]] [['+v+', 0], [1, 1]] [[0, 0], [1, 1]]'])];
        return traced(code,steps,step,T('A et B sont deux listes extérieures qui pointent encore vers R1 et R2. La copie profonde C possède ici ses propres lignes R3 et R4.','A and B are different outer lists that still refer to R1 and R2. Deep copy C has independent rows R3 and R4 here.','القائمتان الخارجيتان A وB مختلفتان لكنهما تشيران إلى الصفين R1 وR2. تمتلك النسخة العميقة C صفين مستقلين R3 وR4 في هذا المثال.'));
      }
    },
    {
      id:'scope',title:T('Portée locale et globale','Local and global scope','النطاق المحلي والعام'),
      concept:T('def · paramètres · espace de noms · return','def · parameters · namespace · return','def · المعاملات · نطاق الأسماء · return'),
      desc:T('Entrez dans une fonction et observez son espace de noms distinct, puis sa disparition à la fin de l’appel.','Enter a function and observe its distinct namespace, then its departure at the end of the call.','ادخل إلى الدالة ولاحظ نطاق أسمائها المستقل ثم انتهاءه عند الرجوع من الاستدعاء.'),
      params:[p('g',T('Coefficient global','Global coefficient','المعامل العام'),1,20,1,10),p('c',T('Coefficient local','Local coefficient','المعامل المحلي'),1,10,1,3),p('x',T('Argument','Argument','الوسيط'),1,10,1,4),stepParam(7)],animate:'step',
      compute({g,c,x,step}){
        const code=['coefficient = '+g,'def scale(x):','    coefficient = '+c,'    result = coefficient * x','    return result','answer = scale('+x+')','print(answer, coefficient)'];
        const G0=globalFrame({coefficient:String(g)}),G1=globalFrame({coefficient:String(g),scale:'function'}),G2=globalFrame({coefficient:String(g),scale:'function',answer:String(c*x)});
        const steps=[frame(null),frame(1,[G0]),frame(2,[G1]),frame(6,[G1,localFrame('scale(x)',{x:String(x)})]),frame(3,[G1,localFrame('scale(x)',{x:String(x),coefficient:String(c)})]),frame(4,[G1,localFrame('scale(x)',{x:String(x),coefficient:String(c),result:String(c*x)})]),frame(5,[G2]),frame(7,[G2],[],[c*x+' '+g])];
        return traced(code,steps,step,T('L’affectation de coefficient dans scale crée un nom local. Le résultat revient à l’appelant par return ; le coefficient du module reste inchangé.','Assignment to coefficient inside scale creates a local name. return sends a result to the caller; the module coefficient remains unchanged.','يُنشئ إسناد coefficient داخل scale اسماً محلياً. تعيد return النتيجة إلى المستدعي ويظل معامل الوحدة العام دون تغيير.'));
      }
    },
    {
      id:'args',title:T('Passage d’arguments et mutation','Argument passing and mutation','تمرير الوسائط وتعديل الكائنات'),
      concept:T('fonction · paramètre · référence · mutation','function · parameter · reference · mutation','الدالة · المعامل · المرجع · تعديل الكائن'),
      desc:T('Un paramètre de fonction est un nouveau nom lié au même objet fourni par l’appelant. Comparez mutation et réaffectation.','A function parameter is a new name bound to the object supplied by the caller. Compare mutation and rebinding.','معامل الدالة اسم جديد مرتبط بالكائن الذي يمرره المستدعي. قارن تعديل الكائن بإعادة ربط الاسم.'),
      params:[p('v',T('Valeur ajoutée','Appended value','القيمة المضافة'),1,20,1,5),stepParam(7)],animate:'step',
      compute({v,step}){
        const code=['def modify(items):','    items.append('+v+')','    items = [99]','    return items','data = [1, 2]','result = modify(data)','print(data, result)'];
        const A=obj('A','list','[1, 2]'),B=obj('A','list','[1, 2, '+v+']'),C=obj('B','list','[99]'),G0=globalFrame({modify:'function'}),G1=globalFrame({modify:'function',data:'A'}),G2=globalFrame({modify:'function',data:'A',result:'B'});
        const steps=[frame(null),frame(1,[G0]),frame(5,[G1],[A]),frame(6,[G1,localFrame('modify(items)',{items:'A'})],[A]),frame(2,[G1,localFrame('modify(items)',{items:'A'})],[B]),frame(3,[G1,localFrame('modify(items)',{items:'B'})],[B,C]),frame(4,[G2],[B,C]),frame(7,[G2],[B,C],['[1, 2, '+v+'] [99]'])];
        return traced(code,steps,step,T('Python lie les paramètres aux objets transmis. append modifie A, mais items = [99] lie seulement le nom local à B. return transmet B.','Python binds parameters to supplied objects. append mutates A, but items = [99] merely rebinds the local name to B. return supplies B.','يربط بايثون المعامل بالكائن الممرر. تعدّل append الكائن A، بينما يعيد items = [99] ربط الاسم المحلي بالكائن B فقط؛ ثم تعيد return الكائن B.'));
      }
    },
    {
      id:'control',title:T('Conditions et chemins d’exécution','Conditions and control flow','الشروط ومسارات التنفيذ'),
      concept:T('if · elif · else · bool · comparaisons','if · elif · else · bool · comparisons','if · elif · else · bool · المقارنات'),
      desc:T('Changez la température et la limite pour observer quel bloc est exécuté et où les autres sont ignorés. Exemple de classification fictif.','Change temperature and threshold to observe which branch executes and which are skipped. Fictional classification example.','غيّر الحرارة والحد لتحديد الفرع المنفّذ والفروع المتجاوزة. مثال تصنيف افتراضي.'),
      params:[p('temp',T('Température','Temperature','درجة الحرارة'),0,100,1,60,'°C'),p('limit',T('Limite haute','Upper limit','الحد الأعلى'),40,80,1,60,'°C'),stepParam(5)],animate:'step',
      compute({temp,limit,step}){
        const code=['T = '+temp,'limit = '+limit,'if T >= limit:','    status = "HIGH"','elif T < 20:','    status = "LOW"','else:','    status = "NORMAL"','print(status)'];
        const status=temp>=limit?'HIGH':temp<20?'LOW':'NORMAL',line=temp>=limit?4:temp<20?6:8,bindings={T:String(temp),limit:String(limit)};
        const steps=[frame(null),frame(1,[globalFrame({T:String(temp)})]),frame(2,[globalFrame(bindings)]),frame(temp>=limit?3:5,[globalFrame({...bindings,'T >= limit':String(temp>=limit?'True':'False'),'T < 20':temp>=limit?'—':String(temp<20?'True':'False')})]),frame(line,[globalFrame({...bindings,status:'"'+status+'"'})]),frame(9,[globalFrame({...bindings,status:'"'+status+'"'})],[],[status])];
        return traced(code,steps,step,T('Le premier test vrai exécute son bloc. elif est évalué seulement si if est faux. Ces seuils sont pédagogiques, et non des consignes industrielles.','The first true condition selects its block. elif is evaluated only if if was false. The thresholds are educational, not industrial operating limits.','ينفّذ الفرع الموافق لأول شرط صحيح. ولا يُختبر elif إلا إذا كان if خاطئاً. الحدود تعليمية وليست حدود تشغيل صناعية.'));
      }
    },
    {
      id:'whiletrace',title:T('Boucle : trace du compteur','Loop: counter trace','الحلقة: تتبع العداد'),
      concept:T('while · compteur · condition · accumulation','while · counter · condition · accumulation','while · العداد · الشرط · التراكم'),
      desc:T('Déroulez la boucle instruction par instruction et observez la condition, l’accumulateur et le compteur.','Step through the loop and observe the condition, accumulator and counter.','تتبّع الحلقة ولاحظ الشرط والمجموع التراكمي والعداد.'),
      params:[p('inc',T('Pas ajouté au total','Increment added to total','الزيادة المضافة إلى المجموع'),1,5,1,1),stepParam(16)],animate:'step',
      compute({inc,step}){
        const code=['i = 0','total = 0','while i < 4:','    total += '+inc,'    i += 1','print(total)'];
        const steps=[frame(null),frame(1,[globalFrame({i:'0'})]),frame(2,[globalFrame({i:'0',total:'0'})])];
        for(let i=0;i<4;i++){
          steps.push(frame(3,[globalFrame({i:String(i),total:String(i*inc),'i < 4':'True'})]));
          steps.push(frame(4,[globalFrame({i:String(i),total:String((i+1)*inc)})]));
          steps.push(frame(5,[globalFrame({i:String(i+1),total:String((i+1)*inc)})]));
        }
        steps.push(frame(3,[globalFrame({i:'4',total:String(4*inc),'i < 4':'False'})]));
        steps.push(frame(6,[globalFrame({i:'4',total:String(4*inc)})],[],[String(4*inc)]));
        // Slider positions 0 to 16, inclusive.
        return traced(code,steps,Math.min(step,steps.length-1),T('La condition est retestée avant chaque itération. i += 1 garantit la progression et la boucle se termine lorsque i = 4.','The condition is retested before each iteration. i += 1 ensures progress, and the loop stops when i = 4.','يُعاد اختبار الشرط قبل كل دورة. تضمن i += 1 تقدّم العداد وتتوقف الحلقة عندما يساوي i أربعة.'));
      }
    },
    {
      id:'recursion',title:T('Récursivité : pile d’appels','Recursion: call stack','الاستدعاء الذاتي: مكدس الاستدعاءات'),
      concept:T('fonction récursive · cas de base · retour','recursive function · base case · return','الدالة العودية · الحالة الأساسية · الرجوع'),
      desc:T('Visualisez les appels de factorielle(4), les paramètres locaux et le déroulement des retours. Le calcul reste borné.','Visualize factorial(4) calls, local parameters and returning values. Computation remains bounded.','شاهد استدعاءات عامل 4 ومعاملاتها المحلية وتتابع الرجوع. يظل الحساب محدوداً.'),
      params:[stepParam(10)],animate:'step',
      compute({step}){
        const code=['def fact(n):','    if n == 0:','        return 1','    return n * fact(n-1)','answer = fact(4)','print(answer)'];
        const G=globalFrame({fact:'function'}),fs=n=>localFrame('fact('+n+')',{n:String(n)}),stack=n=>[G,...Array.from({length:5-n},(_,i)=>fs(4-i))];
        const steps=[frame(null),frame(5,stack(4)),frame(4,stack(3)),frame(4,stack(2)),frame(4,stack(1)),frame(4,stack(0)),frame(3,[...stack(1).slice(0,-1),localFrame('fact(1)',{n:'1','fact(0)':'1'})]),frame(4,[...stack(2).slice(0,-1),localFrame('fact(2)',{n:'2','fact(1)':'1'})]),frame(4,[...stack(3).slice(0,-1),localFrame('fact(3)',{n:'3','fact(2)':'2'})]),frame(4,[...stack(4).slice(0,-1),localFrame('fact(4)',{n:'4','fact(3)':'6'})]),frame(6,[globalFrame({fact:'function',answer:'24'})],[],['24'])];
        return traced(code,steps,step,T('Chaque appel possède son propre n. Au cas de base n = 0, l’appel renvoie 1 ; les retours calculent 1, 2, 6 puis 24. Sans cas de base correct, la récursion peut échouer.','Every call has its own n. At the base case n = 0, the call returns 1; unwinding computes 1, 2, 6 and 24. Without a correct base case, recursion may fail.','لكل استدعاء قيمته المحلية n. عند الحالة الأساسية n = 0 يعيد الاستدعاء 1، وتحسب مراحل الرجوع 1 ثم 2 ثم 6 ثم 24. قد يفشل الاستدعاء الذاتي دون حالة أساسية صحيحة.'));
      }
    }
  ];
  const extraTraceLabs=[
    {
      id:'operators',title:T('Opérateurs, division et types','Operators, division and types','المعاملات والقسمة والأنواع'),
      concept:T('int · float · / · // · % · ** · priorité','int · float · / · // · % · ** · precedence','int · float · / · // · % · ** · الأولوية'),
      desc:T('Comparez division réelle, quotient entier, reste et priorité des opérations, y compris avec un numérateur négatif.','Compare true division, floor division, remainder and precedence, including a negative numerator.','قارن القسمة الحقيقية والقسمة نحو الأسفل والباقي وأولوية العمليات، بما فيها البسط السالب.'),
      params:[p('a',T('Numérateur a','Numerator a','البسط a'),-20,20,1,7),p('b',T('Diviseur b','Divisor b','المقسوم عليه b'),1,8,1,3),stepParam(7)],animate:'step',
      compute({a,b,step}){
        const code=['a, b = '+a+', '+b,'q = a / b','f = a // b','r = a % b','z = a + b * 2','w = (a + b) * 2','print(f, r, z, w)'];
        const q=a/b,floor=Math.floor(q),r=a-floor*b,z=a+b*2,w=(a+b)*2;
        const vals={a:String(a)+' : int',b:String(b)+' : int'},st=[frame(null),frame(1,[globalFrame(vals)]),frame(2,[globalFrame({...vals,q:String(q)+' : float'})]),frame(3,[globalFrame({...vals,q:String(q)+' : float',f:String(floor)+' : int'})]),frame(4,[globalFrame({...vals,q:String(q),f:String(floor),r:String(r)})]),frame(5,[globalFrame({...vals,q:String(q),f:String(floor),r:String(r),z:String(z)})]),frame(6,[globalFrame({...vals,q:String(q),f:String(floor),r:String(r),z:String(z),w:String(w)})]),frame(7,[globalFrame({...vals,q:String(q),f:String(floor),r:String(r),z:String(z),w:String(w)})],[],[[floor,r,z,w].join(' ')])];
        return traced(code,st,step,T('La division / renvoie un float, // arrondit vers −∞, et a = b×(a//b) + a%b. La multiplication précède l’addition sauf parenthèses.','Division / returns a float; // rounds toward −∞, and a = b×(a//b) + a%b. Multiplication precedes addition unless parentheses change the order.','تعيد / عدداً عشرياً، وتقرب // نحو سالب اللانهاية؛ وتتحقق علاقة a = b×(a//b) + a%b. يسبق الضرب الجمع إلا بتغيير ترتيب الأقواس.'));
      }
    },
    {
      id:'slices',title:T('Chaînes : indices et tranches','Strings: indices and slices','السلاسل النصية: الفهارس والشرائح'),
      concept:T('str · index · slice · len()','str · index · slice · len()','str · الفهرس · الشريحة · len()'),
      desc:T('Visualisez les indices positifs et négatifs d’une chaîne. Modifiez début, fin et pas.','Visualize positive and negative indices of a string. Adjust start, stop and step.','شاهد الفهارس الموجبة والسالبة لسلسلة، وغيّر البداية والنهاية والخطوة.'),
      params:[p('start',T('Début','Start','البداية'),-6,6,1,1),p('stop',T('Fin exclue','Exclusive stop','النهاية غير المشمولة'),-6,6,1,5),p('stride',T('Pas','Step','الخطوة'),1,3,1,1),stepParam(3)],animate:'step',
      compute({start,stop,stride,step}){
        const s='PUMP07',norm=n=>n<0?Math.max(0,6+n):Math.min(6,n),a=norm(start),b=norm(stop),indices=[];
        for(let i=a;i<b;i+=stride)indices.push(i);
        const part=indices.map(i=>s[i]).join('');
        const code=['s = "PUMP07"','part = s['+start+':'+stop+':'+stride+']','print(repr(part), len(part))'];
        const chars=[...s].map((c,i)=>obj(String(i)+' / '+String(i-6),'str',c+(indices.includes(i)?'  ✓':'')));
        const st=[frame(null),frame(1,[globalFrame({s:'"PUMP07"'})],chars.map((o,i)=>obj(o.id,o.type,s[i]))),frame(2,[globalFrame({s:'"PUMP07"',part:'"'+part+'"','indices':'['+indices.join(', ')+']'})],chars),frame(3,[globalFrame({s:'"PUMP07"',part:'"'+part+'"'})],chars,["'"+part+"' "+part.length])];
        return traced(code,st,step,T('Les indices négatifs sont relatifs à la fin ; la borne stop est exclue. Le découpage crée une chaîne sans modifier s. Les cases cochées sont les caractères sélectionnés.','Negative indices are relative to the end; the stop index is excluded. Slicing produces a string without changing s. Check marks identify selected characters.','الفهارس السالبة تُحسب نسبةً إلى النهاية، ولا يُضمَّن فهرس التوقف. تنشئ الشريحة سلسلة دون تغيير s. تشير علامات الاختيار إلى الأحرف المختارة.'));
      }
    },
    {
      id:'mappings',title:T('Dictionnaires et ensembles','Dictionaries and sets','القواميس والمجموعات'),
      concept:T('dict · set · get() · in · clés uniques','dict · set · get() · in · unique keys','dict · set · get() · in · المفاتيح الفريدة'),
      desc:T('Sélectionnez un identifiant de capteur, puis examinez sa présence dans un dictionnaire et dans un ensemble de capteurs actifs.','Choose a sensor ID and inspect membership in a dictionary and a set of active sensors.','اختر معرف حساس وافحص وجوده في القاموس وفي مجموعة الحساسات النشطة.'),
      params:[p('key',T('Identifiant Tᵢ','Sensor ID Tᵢ','معرف الحساس Tᵢ'),1,4,1,3),p('v',T('Nouvelle lecture T2','New T2 reading','قراءة T2 الجديدة'),10,40,1,25),stepParam(6)],animate:'step',
      compute({key,v,step}){
        const k='T'+key,reading={T1:20,T2:v,T3:22}[k],inDict=key<=3,inSet=key===1||key===3;
        const code=['readings = {"T1": 20, "T2": 24}','active = {"T1", "T3"}','readings["T2"] = '+v,'readings["T3"] = 22','key = "'+k+'"','print(readings.get(key), key in readings, key in active)'];
        const A=obj('A','dict','{T1: 20, T2: 24}'),B=obj('B','set','{T1, T3}'),C=obj('A','dict','{T1: 20, T2: '+v+'}'),D=obj('A','dict','{T1: 20, T2: '+v+', T3: 22}');
        const names={readings:'A',active:'B'},st=[frame(null),frame(1,[globalFrame({readings:'A'})],[A]),frame(2,[globalFrame(names)],[A,B]),frame(3,[globalFrame(names)],[C,B]),frame(4,[globalFrame(names)],[D,B]),frame(5,[globalFrame({...names,key:'"'+k+'"'})],[D,B]),frame(6,[globalFrame({...names,key:'"'+k+'"'})],[D,B],[(reading??'None')+' '+(inDict?'True':'False')+' '+(inSet?'True':'False')])];
        return traced(code,st,step,T('Une clé ne figure qu’une fois dans un dictionnaire ; son affectation remplace sa valeur. get renvoie None si la clé est absente. in teste les clés du dict et les éléments d’un set, qui n’a pas d’ordre garanti.','A key occurs once in a dictionary; assignment replaces its value. get returns None for an absent key. in tests dictionary keys and set elements; sets have no guaranteed order.','يظهر المفتاح مرة واحدة في القاموس؛ يستبدل إسناده القيمة. تعيد get قيمة None عند غياب المفتاح. يختبر in مفاتيح القاموس وعناصر المجموعة، ولا يوجد ترتيب مضمون للمجموعة.'));
      }
    },
    {
      id:'instances',title:T('Classes et instances indépendantes','Classes and independent instances','الأصناف والكائنات المستقلة'),
      concept:T('class · __init__ · self · attribut · méthode','class · __init__ · self · attribute · method','class · __init__ · self · السمة · الطريقة'),
      desc:T('Créez deux capteurs du même type et modifiez un seul état. Les attributs d’instance restent indépendants.','Create two sensors of the same type and update one state only. Instance attributes remain independent.','أنشئ حساسين من الصنف نفسه وعدّل حالة أحدهما فقط؛ تظل سمات الكائنين مستقلة.'),
      params:[p('a',T('Lecture initiale A','Initial reading A','قراءة A الابتدائية'),0,50,1,20),p('b',T('Lecture initiale B','Initial reading B','قراءة B الابتدائية'),0,50,1,24),p('v',T('Nouvelle lecture A','New reading A','قراءة A الجديدة'),0,50,1,31),stepParam(5)],animate:'step',
      compute({a,b,v,step}){
        const code=['class Sensor:','    def __init__(self, value):','        self.value = value','    def update(self, value):','        self.value = value','a = Sensor('+a+')','b = Sensor('+b+')','a.update('+v+')','print(a.value, b.value, a is b)'];
        const A=obj('A','Sensor','value = '+a),B=obj('B','Sensor','value = '+b),C=obj('A','Sensor','value = '+v),names={Sensor:'class',a:'A',b:'B'};
        const st=[frame(null),frame(1,[globalFrame({Sensor:'class'})]),frame(6,[globalFrame({Sensor:'class',a:'A'})],[A]),frame(7,[globalFrame(names)],[A,B]),frame(8,[globalFrame(names)],[C,B]),frame(9,[globalFrame(names)],[C,B],[v+' '+b+' False'])];
        return traced(code,st,step,T('Chaque appel à Sensor crée ici une instance distincte ; self désigne l’instance recevant la méthode. Modifier a.value ne modifie pas b.value. Les appels au constructeur et à la méthode sont montrés comme étapes complètes.','Each Sensor call creates a distinct instance here; self refers to the instance receiving the method. Updating a.value does not change b.value. Constructor and method calls are shown as complete steps.','ينشئ كل استدعاء لـ Sensor كائناً مستقلاً، وتشير self إلى الكائن الذي يتلقى الطريقة. لا يغيّر تحديث a.value قيمة b.value. تُعرض استدعاءات المنشئ والطريقة كمراحل كاملة.'));
      }
    },
    {
      id:'exceptions',title:T('Exceptions et validation numérique','Exceptions and numeric validation','الاستثناءات والتحقق العددي'),
      concept:T('try · except · else · float() · ValueError','try · except · else · float() · ValueError','try · except · else · float() · ValueError'),
      desc:T('Sélectionnez une entrée valide, invalide ou vide, puis suivez la branche normale ou le traitement d’erreur.','Choose a valid, invalid or empty input, then trace the normal branch or error handling.','اختر إدخالاً صالحاً أو غير صالح أو فارغاً ثم تتبع المسار العادي أو معالجة الخطأ.'),
      params:[p('input',T('Entrée : 1 = 24.5 ; 2 = bad ; 3 = vide','Input: 1 = 24.5; 2 = bad; 3 = empty','الإدخال: 1 = 24.5؛ 2 = bad؛ 3 = فارغ'),1,3,1,2),stepParam(4)],animate:'step',
      compute({input,step}){
        const raw=['24.5','bad',''][input-1],valid=input===1,output=valid?'OK 24.5':'INVALID';
        const code=['raw = '+JSON.stringify(raw),'try:','    value = float(raw)','except ValueError:','    status = "INVALID"','else:','    status = "OK " + str(value)','print(status)'];
        const b={raw:JSON.stringify(raw)},st=[frame(null),frame(1,[globalFrame(b)]),frame(3,[globalFrame(valid?{...b,value:'24.5'}:{...b,exception:'ValueError'})]),frame(valid?7:5,[globalFrame(valid?{...b,value:'24.5',status:JSON.stringify(output)}:{...b,status:JSON.stringify(output)})]),frame(8,[globalFrame({...b,status:JSON.stringify(output)})],[],[output])];
        return traced(code,st,step,T('Si float échoue, ValueError transfère le contrôle à except. else est exécuté uniquement si le bloc try se termine sans exception. Une valeur numérique spéciale comme NaN nécessiterait aussi une vérification de finitude.','If float fails, ValueError transfers control to except. else runs only when try completes without exception. Special numeric values such as NaN would also require a finiteness check.','عند فشل float ينتقل التنفيذ إلى except بسبب ValueError. لا تنفّذ else إلا إذا انتهت try دون استثناء؛ وتحتاج قيم خاصة مثل NaN إلى التحقق من محدوديتها.'));
      }
    },
    {
      id:'fileio',title:T('Fichier : lecture et curseur','File reading and cursor','قراءة الملف ومؤشر الموضع'),
      concept:T('with · readline() · tell() · EOF · StringIO','with · readline() · tell() · EOF · StringIO','with · readline() · tell() · EOF · StringIO'),
      desc:T('Examinez un flux textuel en mémoire, comme un fichier texte, sans toucher à vos fichiers. Le curseur avance à mesure des lectures.','Inspect an in-memory text stream, like a text file, without touching your files. The cursor advances as lines are read.','افحص تدفقاً نصياً في الذاكرة شبيهاً بالملف النصي دون المساس بملفاتك؛ يتقدم مؤشر القراءة عند قراءة الأسطر.'),
      params:[p('v',T('Deuxième mesure','Second reading','القياس الثاني'),10,99,1,24),stepParam(6)],animate:'step',
      compute({v,step}){
        const text='20\n'+v+'\n',pos=text.length,code=['from io import StringIO','with StringIO('+JSON.stringify(text)+') as f:','    first = f.readline()','    second = f.readline()','    end = f.readline()','    print(f.tell(), repr(end))','print(f.closed)'];
        const F=(value)=>obj('F','StringIO',value),st=[frame(null),frame(2,[globalFrame({f:'F'})],[F('position = 0')]),frame(3,[globalFrame({f:'F',first:'"20\\n"'})],[F('position = 3')]),frame(4,[globalFrame({f:'F',first:'"20\\n"',second:'"'+v+'\\n"'})],[F('position = '+pos)]),frame(5,[globalFrame({f:'F',first:'"20\\n"',second:'"'+v+'\\n"',end:'""'})],[F('position = '+pos+' / EOF')]),frame(6,[globalFrame({f:'F',end:'""'})],[F('position = '+pos+' / EOF')],[pos+" ''"]),frame(7,[globalFrame({f:'F'})],[F('closed = True')],[pos+" ''",'True'])];
        return traced(code,st,step,T('readline conserve le caractère de fin de ligne et renvoie une chaîne vide à EOF. tell indique la position dans ce flux StringIO ; un fichier texte réel peut utiliser une position opaque. with ferme le flux.','readline keeps the newline and returns an empty string at EOF. tell gives the position in this StringIO stream; real text files may use an opaque position. with closes the stream.','تحفظ readline محرف نهاية السطر وتعيد سلسلة فارغة عند نهاية الملف. يحدد tell الموضع داخل تدفق StringIO؛ وقد يستخدم الملف النصي الحقيقي موضعاً غير مباشر. تغلق with التدفق.'));
      }
    },
    {
      id:'binary',title:T('Représentation binaire','Binary representation','التمثيل الثنائي'),
      concept:T('divmod() · // · % · liste · inversion','divmod() · // · % · list · reversal','divmod() · // · % · القائمة · العكس'),
      desc:T('Convertissez un entier de 0 à 15 en quatre bits en observant quotient et reste de chaque division par deux.','Convert an integer from 0 to 15 into four bits, observing quotient and remainder after each division by two.','حوّل عدداً صحيحاً بين 0 و15 إلى أربعة بتات، ولاحظ خارج القسمة والباقي في كل قسمة على اثنين.'),
      params:[p('n',T('Entier','Integer','العدد الصحيح'),0,15,1,13),stepParam(6)],animate:'step',
      compute({n,step}){
        const code=['n = '+n,'bits = []','for _ in range(4):','    n, r = divmod(n, 2)','    bits.append(str(r))','result = "".join(reversed(bits))','print(result)'];
        let q=n,bits=[],st=[frame(null),frame(2,[globalFrame({n:String(q),bits:'[]'})])];
        for(let i=0;i<4;i++){const r=q%2;q=Math.floor(q/2);bits.push(String(r));st.push(frame(5,[globalFrame({n:String(q),r:String(r),bits:JSON.stringify(bits)})],[obj('A','list',JSON.stringify(bits))]))}
        const result=bits.slice().reverse().join('');st.push(frame(7,[globalFrame({result:JSON.stringify(result),n:String(q)})],[],[result]));
        return traced(code,st,step,T('Chaque reste est un bit, du poids le plus faible au plus fort. Inverser l’ordre fournit quatre bits ; la méthode comporte ici exactement quatre itérations.','Each remainder is a bit, from least to most significant. Reversal produces four bits; the method here uses exactly four iterations.','كل باقٍ هو بت من الأقل وزناً إلى الأكبر. يؤدي عكس الترتيب إلى تمثيل من أربعة بتات؛ تستخدم الطريقة أربع دورات بالضبط.'));
      }
    },
    {
      id:'search',title:T('Recherche linéaire et coût','Linear search and cost','البحث الخطي والكلفة'),
      concept:T('enumerate() · if · break · coût O(n)','enumerate() · if · break · O(n) cost','enumerate() · if · break · الكلفة O(n)'),
      desc:T('Choisissez une cible et visualisez les comparaisons successives. Le nombre de comparaisons dépend de la position ou de l’absence de la cible.','Choose a target and visualize successive comparisons. Comparison count depends on target position or absence.','اختر قيمة مستهدفة وشاهد المقارنات المتتابعة. يعتمد عددها على موضع القيمة أو غيابها.'),
      params:[p('target',T('Valeur recherchée','Target value','القيمة المستهدفة'),1,9,1,7),stepParam(6)],animate:'step',
      compute({target,step}){
        const a=[2,4,7,9,5],idx=a.indexOf(target),comparisons=idx<0?a.length:idx+1;
        const code=['data = [2, 4, 7, 9, 5]','target = '+target,'index = None','checks = 0','for i, x in enumerate(data):','    checks += 1','    if x == target:','        index = i','        break','print(index, checks)'];
        const st=[frame(null),frame(4,[globalFrame({target:String(target),index:'None',checks:'0'})],[obj('A','list','[2, 4, 7, 9, 5]')])];
        for(let i=0;i<5;i++){
          let checked=Math.min(i+1,comparisons),result=idx>=0&&checked===comparisons?String(idx):'None';
          if(i===4||i>=comparisons){st.push(frame(10,[globalFrame({target:String(target),index:idx<0?'None':String(idx),checks:String(comparisons)})],[],[(idx<0?'None':idx)+' '+comparisons]));continue}
          st.push(frame(a[i]===target?8:7,[globalFrame({target:String(target),i:String(i),x:String(a[i]),'x == target':a[i]===target?'True':'False',index:result,checks:String(checked)})],a.map((x,j)=>obj(String(j),'int',String(x)+(i===j?'  ✓':'')))));
        }
        return traced(code,st,step,T('La recherche s’arrête au premier élément égal à la cible. Sinon, les cinq éléments sont examinés. Les étapes restantes affichent l’état final après l’arrêt ; au pire, la recherche linéaire coûte O(n).','Search stops at the first equal element; otherwise all five elements are examined. Remaining steps display the final state after termination. Linear search has O(n) worst-case cost.','يتوقف البحث عند أول عنصر مطابق، وإلا يُفحص العناصر الخمسة. تعرض المراحل المتبقية الحالة النهائية بعد التوقف؛ كلفة البحث الخطي في أسوأ حالة O(n).'));
      }
    }
  ];
  traceLabs.push(...extraTraceLabs);

  // Conceptual traces appear first; the eight numerical labs remain available.
  labs.unshift(...traceLabs);
  function traceMarkup(trace,lang){
    const tr=v=>choose(v,lang),cur=trace.current;
    const currentLine=cur.line===null?tr(traceLabels.notStarted):trace.code[cur.line-1]||'—';
    const lines=trace.code.map((s,i)=>'<div class="psl-trace-line'+(cur.line===i+1?' active':'')+'" '+(cur.line===i+1?'aria-current="step"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span><code>'+E(s)+'</code></div>').join('');
    const frames=cur.frames.length?cur.frames.map(f=>'<div class="psl-frame"><h5>'+E(tr(f.name))+'</h5><div dir="ltr" class="psl-bindings">'+Object.entries(f.bindings).map(([key,value])=>'<div class="psl-binding"><code>'+E(key)+'</code><span aria-hidden="true">→</span><code class="psl-target">'+E(value)+'</code></div>').join('')+'</div></div>').join(''):'<p class="psl-empty">'+E(tr(labUi.empty))+'</p>';
    const objects=cur.objects.map(o=>'<div class="psl-object" dir="ltr"><b>'+E(o.id)+'</b><small>'+E(o.type)+'</small><code>'+E(o.value)+'</code></div>').join('');
    return '<div class="psl-trace"><div class="psl-trace-current"><strong>'+E(tr(traceLabels.statement))+'</strong><code dir="ltr">'+E(currentLine)+'</code></div><div class="psl-trace-grid"><section><h4>'+E(tr(labUi.source))+'</h4><div class="psl-program" dir="ltr">'+lines+'</div></section><section><h4>'+E(tr(labUi.memory))+'</h4><div class="psl-frame-list">'+frames+'</div>'+(objects?'<h4>'+E(tr(traceLabels.objects))+'</h4><div class="psl-objects">'+objects+'</div><p class="psl-trace-hint">'+E(tr(traceLabels.symbolic))+'</p>':'')+'</section></div><section class="psl-console"><h4>'+E(tr(traceLabels.output))+'</h4><pre dir="ltr">'+E(cur.output.length?cur.output.join('\n'):tr(traceLabels.empty))+'</pre></section></div>';
  }

  function extent(values){
    let min=Math.min(...values),max=Math.max(...values);
    if(min===max){let pad=Math.max(Math.abs(min)*.12,.5);return [min-pad,max+pad]}
    const pad=(max-min)*.085;return [min-pad,max+pad];
  }
  function plot(chart,lang,id,compact=false) {
    const points=chart.series.flatMap(s=>s.pts).filter(p=>finite(p[0])&&finite(p[1]));
    if(!points.length)return '';
    const W=compact?390:820,H=compact?320:410,pad={l:compact?64:84,r:compact?20:32,t:24,b:62};
    let [xmin,xmax]=chart.xrange||extent(points.map(p=>p[0])),[ymin,ymax]=chart.yrange||extent(points.map(p=>p[1]));
    if(chart.zero){if(!chart.xrange){xmin=Math.min(xmin,0);xmax=Math.max(xmax,0)}if(!chart.yrange){ymin=Math.min(ymin,0);ymax=Math.max(ymax,0)}}
    if(chart.equal){
      const sx=(xmax-xmin)/(W-pad.l-pad.r),sy=(ymax-ymin)/(H-pad.t-pad.b),m=Math.max(sx,sy);
      const mx=(xmin+xmax)/2,my=(ymin+ymax)/2;
      xmin=mx-m*(W-pad.l-pad.r)/2;xmax=mx+m*(W-pad.l-pad.r)/2;
      ymin=my-m*(H-pad.t-pad.b)/2;ymax=my+m*(H-pad.t-pad.b)/2;
    }
    if(!(xmax>xmin&&ymax>ymin))return '';
    const X=x=>pad.l+(x-xmin)/(xmax-xmin)*(W-pad.l-pad.r),Y=y=>H-pad.b-(y-ymin)/(ymax-ymin)*(H-pad.t-pad.b),fmt=x=>E(f(x,3)),safeId=String(id).replace(/[^A-Za-z0-9_-]/g,'_');
    const path=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(2)+','+Y(p[1]).toFixed(2)).join(' ');
    const defs=palette.map((c,i)=>'<marker id="'+safeId+'-arrow'+i+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0 0 L8 4 L0 8 z" fill="'+c+'"/></marker>').join('');
    let markup='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+E(choose(common.plot,lang)+': '+choose(chart.x,lang)+' / '+choose(chart.y,lang))+'" class="psl-plot" direction="ltr"><title>'+E(choose(chart.x,lang)+' — '+choose(chart.y,lang))+'</title><defs><clipPath id="'+safeId+'-clip"><rect x="'+pad.l+'" y="'+pad.t+'" width="'+(W-pad.l-pad.r)+'" height="'+(H-pad.t-pad.b)+'"/></clipPath>'+defs+'</defs>';
    markup+='<rect x="'+pad.l+'" y="'+pad.t+'" width="'+(W-pad.l-pad.r)+'" height="'+(H-pad.t-pad.b)+'" rx="8" fill="var(--panel,#15263a)" stroke="var(--line,#405065)"/>';
    markup+='<g clip-path="url(#'+safeId+'-clip)">';
    for(const b of chart.bands||[]){markup+='<rect x="'+X(b.from)+'" y="'+pad.t+'" width="'+Math.max(1,X(b.to)-X(b.from))+'" height="'+(H-pad.t-pad.b)+'" fill="'+palette[b.color]+'" fill-opacity=".16"/>'}
    for(const b of chart.horizontalBands||[]){markup+='<rect x="'+pad.l+'" y="'+Y(b.to)+'" width="'+(W-pad.l-pad.r)+'" height="'+Math.max(0,Y(b.from)-Y(b.to))+'" fill="'+palette[b.color]+'" fill-opacity=".09"/>'}
    for(const a of chart.areas||[]){markup+='<path d="'+path(a)+' Z" fill="'+palette[1]+'" fill-opacity=".17" stroke="'+palette[1]+'" stroke-opacity=".5" stroke-width="1"/>'}
    for(let i=0;i<=5;i++){const x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;
      markup+='<path d="M'+X(x)+' '+pad.t+' V'+(H-pad.b)+' M'+pad.l+' '+Y(y)+' H'+(W-pad.r)+'" stroke="var(--line,#405065)" stroke-width="1" stroke-opacity=".55" fill="none"/>';
    }
    if(chart.zero){if(xmin<0&&xmax>0)markup+='<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+pad.t+'" y2="'+(H-pad.b)+'" stroke="var(--muted,#bac5d1)" stroke-width="1.5"/>';if(ymin<0&&ymax>0)markup+='<line x1="'+pad.l+'" x2="'+(W-pad.r)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="var(--muted,#bac5d1)" stroke-width="1.5"/>'}
    for(const s of chart.series){const c=palette[s.color],pts=s.pts.filter(p=>finite(p[0])&&finite(p[1]));
      if(pts.length>1&&!s.scatter)markup+='<path d="'+path(pts)+'" fill="none" stroke="'+c+'" stroke-width="'+(s.arrow?2.8:2.5)+'" stroke-linejoin="round" stroke-linecap="round" '+(s.dash?'stroke-dasharray="6 5" ':'')+(s.arrow?'marker-end="url(#'+safeId+'-arrow'+s.color+')"':'')+'/>';
      if(s.dots||pts.length===1||s.scatter)markup+=pts.map(p=>'<circle cx="'+X(p[0]).toFixed(2)+'" cy="'+Y(p[1]).toFixed(2)+'" r="'+(s.scatter?4.1:3.6)+'" fill="'+c+'" stroke="var(--bg,#0b1929)" stroke-width="1.2"><title>'+fmt(p[0])+', '+fmt(p[1])+'</title></circle>').join('');
    }
    markup+='</g>';
    for(let i=0;i<=5;i++){const x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;markup+='<text x="'+X(x)+'" y="'+(H-pad.b+22)+'" text-anchor="middle" class="psl-tick">'+fmt(x)+'</text><text x="'+(pad.l-8)+'" y="'+(Y(y)+4)+'" text-anchor="end" class="psl-tick">'+fmt(y)+'</text>'}
    markup+='<text x="'+((pad.l+W-pad.r)/2)+'" y="'+(H-10)+'" text-anchor="middle" class="psl-axis">'+E(choose(chart.x,lang))+'</text><text x="17" y="'+((pad.t+H-pad.b)/2)+'" text-anchor="middle" transform="rotate(-90 17 '+((pad.t+H-pad.b)/2)+')" class="psl-axis">'+E(choose(chart.y,lang))+'</text></svg>';
    const legend=chart.series.map(s=>'<span><i style="--key:'+palette[s.color]+'"></i>'+E(choose(s.label,lang))+'</span>').join('');
    return '<div class="psl-chart" dir="ltr">'+markup+'<div class="psl-legend" dir="'+(lang==='ar'?'rtl':'ltr')+'">'+legend+'</div></div>';
  }
  const labUi={
    category:T('Catégorie','Category','الفئة'),
    experiment:T('Expérience','Experiment','التجربة'),
    search:T('Rechercher une expérience','Search experiments','البحث عن تجربة'),
    all:T('Toutes les catégories','All categories','جميع الفئات'),
    select:T('Choisissez un résultat','Choose a result','اختر نتيجة'),
    none:T('Aucun résultat','No results','لا توجد نتائج'),
    objective:T('Objectif','Learning objective','هدف التعلم'),
    controls:T('Réglages','Controls','إعدادات التجربة'),
    visual:T('Visualisation','Visualization','التمثيل التفاعلي'),
    empty:T('Exécutez la première instruction pour voir l’état du programme.','Execute the first statement to reveal program state.','نفّذ التعليمة الأولى لعرض حالة البرنامج.'),
    memory:T('État du programme','Program state','حالة البرنامج'),
    source:T('Code source','Source code','الكود المصدري'),
    live:T('Interactif','Interactive','تفاعلي'),
    results:T('Résultats en direct','Live results','النتائج الفورية'),
    trace:T('Suivi de l’exécution','Execution trace','تتبّع التنفيذ'),
    reset:T('Réinitialiser','Reset','إعادة الضبط')
  };
  const groups=[
    {title:T('Exécution et mémoire','Execution & memory','التنفيذ والذاكرة'),ids:['names','alias','nested','scope','args','recursion','instances']},
    {title:T('Fondements de la programmation','Programming foundations','أساسيات البرمجة'),ids:['operators','slices','mappings','control','whiletrace','exceptions','fileio','binary','search','sum']},
    {title:T('Calcul scientifique et ingénierie','Scientific computing & engineering','الحساب العلمي والهندسة'),ids:['vectors','cooling','reynolds','bisect','integrate','derivative','statistics']}
  ];
  function mount(container,language,initialId){
    if(!container||container.nodeType!==1)return ()=>{};
    if(typeof container._pythonSimLabDispose==='function')container._pythonSimLabDispose();
    const lang=langs.includes(language)?language:'en',tr=v=>choose(v,lang);
    let active=labs.find(l=>l.id===initialId)||labs[0],values={},timer=null,instance='psl-'+(++mount.counter),disposed=false,observer=null,compact=false;
    const state={},activeByCategory=new Map();
    const groupOf=id=>groups.findIndex(g=>g.ids.includes(id));
    const root=document.createElement('section');
    root.className='psl-root';root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
    root.setAttribute('aria-label',tr(text));container.replaceChildren(root);
    root.innerHTML='<div class="psl-toolbar" role="group" aria-label="'+E(tr(labUi.experiment))+'"><label class="psl-field"><span>'+E(tr(labUi.category))+'</span><select class="psl-category"></select></label><label class="psl-field psl-experiment-field"><span>'+E(tr(labUi.experiment))+'</span><select class="psl-experiment"></select></label><label class="psl-field psl-search-field"><span>'+E(tr(labUi.search))+'</span><input type="search" class="psl-search" placeholder="'+E(tr(labUi.search))+'" autocomplete="off"></label><small class="psl-find-status" aria-live="polite"></small></div><div class="psl-body"></div>';
    const category=root.querySelector('.psl-category'),picker=root.querySelector('.psl-experiment'),search=root.querySelector('.psl-search'),body=root.querySelector('.psl-body'),status=root.querySelector('.psl-find-status');
    category.innerHTML='<option value="-1">'+E(tr(labUi.all))+'</option>'+groups.map((g,i)=>'<option value="'+i+'">'+E(tr(g.title))+'</option>').join('');
    category.value=String(groupOf(active.id));
    function normalize(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase().trim()}
    const ordered=groups.flatMap(g=>g.ids.map(id=>labs.find(l=>l.id===id)));
    function matches(){
      const group=Number(category.value),q=normalize(search.value);
      return ordered.filter(l=> (group===-1||groups[group]?.ids.includes(l.id)) && (!q||[l.id,tr(l.title),tr(l.concept),tr(l.desc),l.title.en,l.title.fr,l.title.ar].some(s=>normalize(s).includes(q))));
    }
    function renderPicker(){
      const options=matches(),selected=options.some(l=>l.id===active.id);
      picker.innerHTML=(!selected?'<option value="" disabled selected>'+E(tr(options.length?labUi.select:labUi.none))+'</option>':'')+options.map(l=>'<option data-lab="'+E(l.id)+'" value="'+E(l.id)+'">'+E(tr(l.title))+'</option>').join('');
      picker.disabled=!options.length;
      if(selected)picker.value=active.id;
      status.textContent=search.value?(options.length?options.length+' / '+(Number(category.value)===-1?labs.length:groups[Number(category.value)].ids.length):tr(labUi.none)):'';
    }
    function stop(){
      if(timer!==null){clearInterval(timer);timer=null}
      const b=body.querySelector('[data-psl-play]');
      if(b){b.textContent='▶ '+tr(common.play);b.setAttribute('aria-pressed','false')}
    }
    function select(lab){
      if(!lab)return;stop();active=lab;activeByCategory.set(groupOf(lab.id),lab.id);
      if(!state[lab.id])state[lab.id]=Object.fromEntries(lab.params.map(p=>[p.id,p.value]));
      values=state[lab.id];renderPicker();renderBody()
    }
    category.addEventListener('change',()=>{
      search.value='';const group=Number(category.value);
      const id=activeByCategory.get(group)||groups[group]?.ids[0];
      if(group!==-1&&!groups[group].ids.includes(active.id))select(labs.find(l=>l.id===id));
      else renderPicker()
    });
    search.addEventListener('input',()=>{if(search.value.trim()&&Number(category.value)!==-1)category.value='-1';renderPicker()});
    search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const options=matches();if(options.length===1)select(options[0]);else if(options.length)picker.focus()}});
    picker.addEventListener('change',()=>{const l=labs.find(l=>l.id===picker.value);if(l)select(l)});
    function renderBody(){
      const traceMode=active.animate==='step';
      body.className='psl-body'+(traceMode?' psl-trace-mode':'');
      body.innerHTML='<header class="psl-summary"><div class="psl-titleline"><h2 tabindex="-1">'+E(tr(active.title))+'</h2><span class="psl-live"><i></i>'+E(tr(labUi.live))+'</span></div><p>'+E(tr(active.desc))+'</p><span class="psl-concept"><b>'+E(tr(common.concept))+'</b><span>'+E(tr(active.concept))+'</span></span></header><div class="psl-controls"><div class="psl-controls-head"><h3>'+E(tr(labUi.controls))+'</h3><button type="button" class="psl-reset" data-psl-reset>↻ '+E(tr(labUi.reset))+'</button></div><div class="psl-inputs"></div></div><div class="psl-visual" role="group" aria-label="'+E(tr(labUi.visual))+'">'+(!traceMode?'<div class="psl-metrics" role="group" aria-live="polite" aria-label="'+E(tr(labUi.results))+'"></div>':'')+'<div class="psl-plots"></div></div><aside class="psl-observe"><b>'+E(tr(common.observations))+'</b><p class="psl-note"></p></aside>'+(!traceMode?'<details class="psl-code"><summary>'+E(tr(common.code))+'</summary><p>'+E(tr(common.codeHint))+'</p><pre dir="ltr"><code></code></pre></details>':'');
      const inputs=body.querySelector('.psl-inputs'),controls=body.querySelector('.psl-controls'),animateParam=active.params.find(x=>x.id===active.animate);
      const base=active.params.filter(p=>!traceMode||p.id!=='step');
      if(!base.length)inputs.hidden=true;
      function bindField(param,parent){
        const wrap=document.createElement('div'),field=instance+'-'+active.id+'-'+param.id;wrap.className='psl-control';wrap.dataset.param=param.id;
        wrap.innerHTML='<label for="'+field+'">'+E(tr(param.label))+(param.unit?' <bdi class="psl-unit">('+E(param.unit)+')</bdi>':'')+'</label><div class="psl-controlpair"><input type="range" id="'+field+'" aria-label="'+E(tr(param.label))+'" min="'+param.min+'" max="'+param.max+'" step="'+param.step+'" value="'+values[param.id]+'"><input class="psl-number" type="number" lang="en" dir="ltr" aria-label="'+E(tr(param.label))+'" min="'+param.min+'" max="'+param.max+'" step="'+param.step+'" value="'+values[param.id]+'"></div><div class="psl-range-limits" dir="ltr"><span>'+param.min+'</span><span>'+param.max+'</span></div>';
        const range=wrap.querySelector('input[type=range]'),number=wrap.querySelector('input[type=number]');
        function put(raw){
          if(String(raw).trim()==='')return;
          let v=Number(raw);if(!finite(v))return;
          v=Math.max(param.min,Math.min(param.max,param.min+Math.round((v-param.min)/param.step)*param.step));
          values[param.id]=Number(v.toFixed(8));syncControls();update()
        }
        range.addEventListener('input',()=>{stop();put(range.value)});
        number.addEventListener('change',()=>{stop();put(number.value);syncControls()});
        number.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();number.blur()}});
        parent.appendChild(wrap)
      }
      base.forEach(p=>bindField(p,inputs));
      if(animateParam){
        const actions=document.createElement('div');actions.className='psl-actions';
        if(traceMode){
          actions.classList.add('psl-timeline');actions.innerHTML='<div class="psl-timeline-buttons"><button class="psl-secondary" type="button" data-psl-prev>← '+E(tr(traceLabels.prev))+'</button><button class="psl-primary" type="button" data-psl-play aria-pressed="false">▶ '+E(tr(common.play))+'</button><button class="psl-secondary" type="button" data-psl-next>'+E(tr(traceLabels.next))+' →</button></div>';
          bindField(animateParam,actions);
          const move=delta=>{stop();values.step=Math.max(animateParam.min,Math.min(animateParam.max,values.step+delta));syncControls();update()};
          actions.querySelector('[data-psl-prev]').addEventListener('click',()=>move(-1));
          actions.querySelector('[data-psl-next]').addEventListener('click',()=>move(1))
        }else actions.innerHTML='<button class="psl-primary" type="button" data-psl-play aria-pressed="false">▶ '+E(tr(common.play))+'</button>';
        (traceMode?controls:controls.querySelector('.psl-controls-head')).appendChild(actions);
        actions.querySelector('[data-psl-play]').addEventListener('click',()=>{
          if(timer!==null){stop();return}
          if(values[animateParam.id]>=animateParam.max)values[animateParam.id]=animateParam.min;
          const play=actions.querySelector('[data-psl-play]');play.textContent='■ '+tr(common.stop);play.setAttribute('aria-pressed','true');syncControls();update();
          timer=setInterval(()=>{
            if(disposed||!container.isConnected||(container.closest('dialog')&&!container.closest('dialog').open)){stop();return}
            values[animateParam.id]=Math.min(animateParam.max,Number((values[animateParam.id]+(animateParam.step||1)).toFixed(8)));
            syncControls();update();if(values[animateParam.id]>=animateParam.max)stop()
          },traceMode?1200:(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?900:350));
        })
      }
      controls.querySelector('[data-psl-reset]').addEventListener('click',()=>{stop();state[active.id]=Object.fromEntries(active.params.map(p=>[p.id,p.value]));values=state[active.id];syncControls();update()});
      syncControls();update()
    }
    function syncControls(){
      for(const w of body.querySelectorAll('[data-param]'))for(const input of w.querySelectorAll('input'))input.value=String(values[w.dataset.param]);
      const prev=body.querySelector('[data-psl-prev]'),next=body.querySelector('[data-psl-next]'),step=active.params.find(p=>p.id==='step');
      if(prev&&step)prev.disabled=values.step<=step.min;if(next&&step)next.disabled=values.step>=step.max
    }
    function update(){
      const result=active.compute(values,lang),metrics=body.querySelector('.psl-metrics'),plots=body.querySelector('.psl-plots');
      if(metrics)metrics.innerHTML=result.metrics.map(m=>'<div class="psl-metric"><span>'+E(tr(m.label))+'</span><strong '+(typeof m.value==='number'?'dir="ltr"':'')+'>'+E(typeof m.value==='number'?f(m.value):m.value)+(m.unit?' <small>'+E(m.unit)+'</small>':'')+'</strong></div>').join('');
      plots.innerHTML=result.trace?traceMarkup(result.trace,lang):plot(result.chart,lang,instance+'-primary',compact)+(result.extra?plot(result.extra,lang,instance+'-extra',compact):'');
      body.querySelector('.psl-note').textContent=tr(result.note);
      const reference=body.querySelector('.psl-code pre code');if(reference)reference.textContent=result.code
    }
    compact=container.clientWidth<560;select(active);
    if(typeof ResizeObserver==='function'){
      observer=new ResizeObserver(entries=>{const next=entries[0].contentRect.width<560;if(next!==compact){compact=next;update()}});
      observer.observe(container)
    }
    const cleanup=()=>{if(disposed)return;disposed=true;stop();observer?.disconnect();if(container._pythonSimLabDispose===cleanup)delete container._pythonSimLabDispose;root.remove()};
    container._pythonSimLabDispose=cleanup;return cleanup
  }
  mount.counter=0;
  // Model definitions also serve as a reproducible numerical test API.
  window.PythonSimLab=Object.freeze({mount,models:labs});
})();
