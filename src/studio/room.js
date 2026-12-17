import { createModel, chrome } from './geometry.js'
import { frameX, frameY, frameW, frameH, frameZ, monitorX, monitorZ, tableX, tableZ, screenAngle, bookAngle } from './layout.js'

const {cos,sin,PI,max,abs,floor}=Math
const TAU=2*PI

export function buildRoom() {
  const model=createModel()
  const {verts,faces,at,world,vertex,face,box,panel,tube,cyl,ball,wire,plane,setOwner}=model
  let randomSeed=155
  function rand(){randomSeed=(randomSeed*16807)%2147483647;return randomSeed/2147483647}
  const ink='#242a2c',ivory='#e8e5d7',oak='#bb875a',paper='#f3f0de',red='#c7482e',blue='#264db1'
  const covers=[ivory,red,'#52634c','#dfb863','#242f39',blue,'#a29a88','#672f23']
  function stack(x,y,z,count){
    for(let i=0;i<count;i++)at(x,y+i*.058,z,(rand()-.5)*.36,()=>{
      box(0,.024,0,.44,.047,.32,paper)
      box(0,.05,0,.45,.011,.33,covers[(i+2)%8])
      box(-.224,.026,0,.013,.055,.33,covers[(i+2)%8])
    })
  }
  function mug(x,z,color){
    cyl(x,1.08,z,.092,.207,color,.105)
    cyl(x,1.287,z,.088,.002,'#523826')
    box(x+.135,1.19,z,.036,.125,.038,color)
    for(const y of [1.13,1.25])box(x+.112,y,z,.065,.033,.038,color)
  }
  const copper='#bc7850',dark='#141429',warm='#ff642c'
  function ficus(){
    at(-4.05,.01,2.705,-.22,()=>{
      cyl(0,0,0,.382,.33,'#303344',.278,32)
      cyl(0,.33,0,.278,.416,'#484c54',.408,32)
      cyl(0,.747,0,.388,.012,'#372325',.388,28)
      const branch='#43352f'
      wire([[0,.74,0],[.04,1.08,.02],[-.042,1.65,.016],[.025,2.03,0],[-.05,2.34,.09]],.025,branch)
      wire([[.03,1.09,0],[.26,1.34,.064],[.33,1.72,.14],[.49,1.87,.11]],.017,branch)
      wire([[0,1.28,0],[-.32,1.51,.08],[-.397,1.92,.12]],.019,branch)
      for(const [x,y,z,a,s,up] of [[0,2.2,0,3.55,.61,.36],[-.04,2.33,.08,1.08,.5,.57],[-.043,2.23,.03,-.33,.69,.12],[.03,2,0,2.05,.51,.21],[0,1.97,0,.78,.57,.06],[-.397,1.92,.12,3.32,.47,.14],[-.35,1.69,.12,1.95,.55,.09],[-.27,1.56,.08,3.63,.59,-.16],[.35,1.78,.14,.76,.56,.12],[.47,1.86,.12,-.6,.48,.23],[.25,1.42,.08,.02,.66,.01],[.23,1.38,.06,1.32,.52,-.15],[.04,1.14,.02,2.15,.64,.13],[-.01,1.54,0,4.9,.56,.31],[0,1.35,0,3.12,.54,-.26]]){
        at(x,y,z,a,()=>{
          const k=verts.length,hue=rand()>.45
          for(let j=0;j<=8;j++){
            const t=j/8,w=.295*s*sin(t*PI)**.76,high=t*up+sin(t*PI)*.125
            for(let i=-1;i<=1;i++)vertex(world(t*s,high-abs(i)*w*.47+i*w*.31,i*w))
            if(j>0){
              let n=k+j*3
              face(n-3,n-2,n+1,n,hue?'#408859':'#347759')
              face(n-2,n-1,n+2,n+1,hue?'#164c3c':'#286244')
            }
          }
          wire([[0,.002,0],[s*.25,.25*up+.097,0],[s*.5,up*.5+.129,0],[s*.75,up*.75+.095,0],[s,up,0]],.005,'#8abb68',4)
        })
      }
    })
  }
  function orbLamp(x,y,z,s){
    cyl(x,y,z,.222*s,.035*s,warm,.208*s,25)
    cyl(x,y+.035*s,z,.21*s,.039*s,warm,.053*s,25)
    cyl(x,y+.074*s,z,.031*s,.446*s,'#ff9437',.031*s,14)
    ball(x,y+.545*s,z,.163*s,.157*s,.163*s,'#fff49b',20,9,0,6)
    for(let i=0;i<9;i++){
      let a=i*PI/18,b=a+PI/18
      cyl(x,y+.519*s+.31*s*sin(a),z,.316*s*cos(a),.31*s*(sin(b)-sin(a)),i===0?'#ff883d':i<3?'#ff450f':'#ff6222',max(.003,.316*s*cos(b)),28)
    }
    const shineStart=faces.length
    cyl(x,y+.498*s,z,.312*s,.021*s,'#fff19f',.313*s,32)
    for(let i=shineStart;i<faces.length;i++)faces[i].kind=6
  }
  function compas(x,z,a,w){
    at(x,0,z,a,()=>{
      for(const i of [-1,1]){
        for(const j of [-1,1]){
          const l=i*(w*.5-.152)
          tube([l,.029,j*.603],[l-i*.167,.99,j*.205],.025,dark,.102,5)
          cyl(l,.019,j*.603,.035,.035,chrome,.035,8)
        }
        box(i*(w*.5-.295),.96,0,.115,.097,1.145,dark)
      }
      box(0,.924,0,w-.65,.12,.133,ink)
      box(0,1.022,0,w,.106,1.395,'#ac6040',2)
      box(0,1.074,0,w-.016,.019,1.373,'#d09160',2)
      box(0,1.052,.698,w-.03,.008,.005,'#ecb885')
    })
  }
  function workArea(){
    setOwner(1)
    compas(monitorX,monitorZ,screenAngle,3.18)
    at(monitorX,0,monitorZ,screenAngle,()=>{
      box(0,.952,-.55,2.88,.018,.04,'#60f5ff',4)
      for(const i of [-1,1]){
        box(i*.916,1.154,-.345,.091,.147,.45,ink)
      }
      box(0,1.23,-.335,2.168,.071,.522,'#cf9660',2)
      box(0,1.173,-.066,.79,.057,.26,'#1d2133')
      tube([-.24,1.28,-.423],[.234,1.57,-.48],.041,chrome)
      tube([.234,1.57,-.48],[0,1.8,-.35],.041,chrome)
      box(0,1.83,-.294,1.827,1.022,.09,'#171927')
      panel(0,1.83,-.245,1.768,.952,11)
      box(0,2.33,-.208,1.065,.06,.085,dark)
      box(0,2.311,-.157,.948,.009,.009,ivory,4)
      box(.04,1.09,.302,1.98,.012,.638,'#263344')
      box(-.071,1.124,.321,1.147,.042,.386,'#cdc8bb')
      for(let j=0;j<14;j++)for(let r=0;r<5;r++){
        if(r===4&&j>3&&j<10)continue
        box(-.583+j*.079,1.157,.17+r*.073,.067,.024,.062,(j===0&&r===0||j===13&&r===2)?warm:j===0||j===13||r===0?'#5f6978':paper)
      }
      box(-.068,1.157,.463,.519,.024,.063,'#fcbe48')
      ball(.739,1.149,.331,.097,.067,.146,paper)
      mug(-1.27,.298,'#b3582d')
      at(.058,0,1.338,-.34,()=>{
        for(let j=0;j<5;j++){
          let a=TAU*j/5,x=cos(a)*.439,z=sin(a)*.439
          tube([0,.196,0],[x,.108,z],.043,chrome,.027)
          ball(x,.082,z,.071,.064,.061,dark,8,5)
        }
        cyl(0,.137,0,.061,.447,chrome,.053)
        ball(0,.623,0,.489,.116,.42,'#36496b',20,8)
        for(let j of [-1,1]){
          wire([[j*.318,.53,.21],[j*.31,.82,.419],[j*.31,1.333,.478]],.027,chrome)
          wire([[j*.419,.63,.129],[j*.449,.884,.127],[j*.449,.884,-.158]],.035,ink)
        }
        ball(0,1.13,.406,.444,.4,.087,'#385376',20,8)
        for(let j=-2;j<=2;j++)box(0,1.154+j*.104,.497-abs(j)*.009,.567-abs(j)*.033,.015,.011,'#66809a')
      })
    })
    setOwner(2)
    compas(tableX,tableZ,bookAngle,2.708)
    at(tableX,0,tableZ,bookAngle,()=>{
      orbLamp(1.007,1.084,-.326,1.083)
      box(0,1.102,0,1.437,.04,.99,'#713122')
      box(0,1.132,0,1.322,.025,.91,ivory)
      plane(0,1.147,0,1.306,.886,12)
      for(let j=0;j<9;j++)box(0,1.154,-.372+j*.092,.056,.026,.019,copper)
      tube([.84,1.105,.031],[.747,1.105,.502],.023,'#392c37')
      tube([.747,1.105,.502],[.735,1.105,.567],.024,'#d7af85',.004)
      at(-.31,0,1.115,.46,()=>{
        for(let j=0;j<3;j++){
          const a=j*TAU/3
          tube([cos(a)*.338,.028,sin(a)*.338],[cos(a)*.227,.59,sin(a)*.227],.031,chrome,.045)
        }
        cyl(0,.549,0,.335,.062,'#673620',.39,27)
        ball(0,.638,0,.384,.083,.384,'#b34a24',20,6)
      })
    })
    setOwner(-1)
  }
  function wall(){
    // One shelf and the wall display share a centerline.
    const cx=-3.524
    box(cx,2.93,-3.531,1.865,.765,.161,'#181927')
    panel(cx,2.93,-3.446,1.812,.72,15)
    box(cx,1.592,-3.339,1.89,.064,.515,'#a77052',2)
    for(const [x,h,w,c] of [[-.688,.434,.112,'#354459'],[-.573,.465,.095,'#d3c1ac'],[-.476,.413,.079,'#956461'],[-.37,.494,.112,'#243342']]){
      box(cx+x,1.625+h/2,-3.318,w,h,.304,c)
      box(cx+x,1.626+h*.75,-3.164,w*.68,.011,.008,'#cec3b0')
    }
    at(cx+.498,1.625,-3.319,.086,()=>stack(0,0,0,2))
    const width=4.44
    box(frameX,.62,-3.2,width,.576,.79,'#433843')
    box(frameX,.924,-3.2,width+.036,.054,.816,'#c18560',2)
    for(let i=-1;i<=1;i++){
      box(frameX+i*width/3,.619,-2.79,width/3-.024,.542,.041,'#77505a')
      box(frameX+i*width/3,.86,-2.763,width/3-.024,.016,.013,'#372636')
    }
  }

    box(0,-.185,0,10.46,.37,7.56,'#48334a')
    box(0,-.027,0,10.45,.068,7.53,'#bf916e',1)
    box(0,1.95,-3.697,10.46,3.9,.165,'#cec0cb')
    box(0,.098,-3.589,10.389,.195,.076,'#514051')
    box(-5.15,.501,0,.171,1.002,7.51,'#918697')
    box(-5.15,3.745,0,.171,.31,7.51,'#bcaabd')
    for(const z of [-3.406,3.391])box(-5.15,2.28,z,.184,2.63,.688,'#b3a4b4')
    box(-5.202,2.293,-.03,.023,2.603,6.148,'#fdf5da',3)
    for(let j=0;j<=4;j++)box(-5.09,2.291,-3.059+j*1.515,.145,2.62,.063,dark)
    for(const y of [1.023,3.559])box(-5.09,y,-.034,.124,.072,6.182,dark)
    for(let j=0;j<4;j++)box(-5.006,3.56-j*.094,-.038,.225,.036,6.133,'#3a3b5c')
    for(let z of [-2.424,2.194])cyl(-4.952,3.217,z,.011,.414,ink)
    cyl(-4.9,2.746,2.721,.011,.821,chrome)
    cyl(-4.9,2.699,2.721,.028,.099,oak)
    box(-4.988,1.011,-.052,.482,.094,6.3,'#d1b089')
    box(-4.764,1.003,-.078,.018,.022,6.28,'#5bdffb',4)
    box(-5.04,.087,0,.114,.172,7.37,'#afa38e')
    setOwner(0)
    box(frameX,frameY,-3.551,frameW+.109,frameH+.102,.146,dark)
    panel(frameX,frameY,frameZ,frameW,frameH,10)
    setOwner(-1)
    panel(3.659,2.721,-3.578,2.192,1.096,13)
    wall();ficus();workArea()

  return model
}
