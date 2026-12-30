import {sensing} from './sensing.js';
import {walker} from './motion.js';
import {group,box,cylinder,loft,paint,ink,TAU,softSpot} from './shapes.js';
import {researcher} from './figure.js';
import {studies} from './studies.js';

function car(parent,green=false) {
  const car=group(parent,-.734,.007,.801);
  car.rotation.y=.49;
  const lacquer=paint(green?'#108579':'#eb662a',.38,.12),roof=paint(green?'#6fbbb0':'#ff8d4b',.44),rubber=paint('#1e3039',.61);
  const glass=paint('#173e4a',.28,.26),trim=paint('#f4f4e5'),light=ink('#fffbd6'),red=ink('#fe5241');
  box(car,lacquer,0,.203,0,.99,.221,.443,.098);
  box(car,rubber,0,.126,0,.993,.053,.402,.025);
  loft(car,glass,[
    [.284,0,0],[.294,.364,.203,0,-.02],[.418,.214,.165,0,-.064],
    [.435,.183,.153,0,-.064],[.436,0,0]
  ],.43,28);
  box(car,roof,-.058,.433,0,.427,.032,.327,.015);
  for(const d of [-1,1]){
    box(car,lacquer,-.051,.365,d*.183,.024,.147,.017,.006).rotation.x=-d*.258;
    box(car,lacquer,.239,.31,d*.23,.084,.038,.049,.014);
    box(car,light,.487,.224,d*.135,.025,.052,.083,.012);
    box(car,red,-.487,.222,d*.14,.025,.059,.077,.01);
    for(const side of [-1,1]){
      const hub=group(car,side*.306,.116,d*.205);
      hub.rotation.x=d*Math.PI/2;
      cylinder(hub,rubber,0,0,0,.111,.074);
      cylinder(hub,trim,0,.038,0,.068,.009);
      cylinder(hub,rubber,0,.044,0,.038,.009);
      cylinder(hub,roof,0,.05,0,.017,.006);
    }
  }
  for(const d of [-1,1]){
    box(car,roof,-.05,.259,.217*d,.044,.011,.008,.004);
    box(car,roof,.174,.259,.217*d,.044,.011,.008,.004);
    box(car,rubber,.069,.209,.222*d,.004,.107,.002);
    box(car,rubber,0,.158,.222*d,.352,.021,.007,.003);
    for(const side of [-1,1]){
      const hub=group(car,side*.306,.116,d*.205);
      hub.rotation.x=d*Math.PI/2;
      for(let j=0;j<6;j++){
        const a=TAU*j/6,spoke=group(hub);spoke.rotation.y=a;
        box(spoke,rubber,0,.045,.055,.017,.005,.022,.002);
      }
    }
  }
  cylinder(car,trim,-.083,.473,0,.063,.057);
  cylinder(car,glass,-.083,.482,0,.065,.017);
  box(car,glass,.498,.167,0,.009,.033,.182,.004);
  softSpot(car,0,.002,0,1.42,.771,.52);
  return car;
}

export async function createModel(scene,source) {
  const portrait=group(scene);
  const figure=await researcher(source);
  portrait.add(figure.scene);
  const base=figure.scene.getObjectByName('body').position;
  for(const d of [-1,1])softSpot(portrait,d*.377+base.x,.018,base.z+.095,1.078,1.272,.66);
  softSpot(portrait,base.x,.012,base.z,2.49,2.01,.34);
  softSpot(portrait,0,-.254,0,5.64,5.31,.37);
  softSpot(portrait,.17,-.256,-.02,6.8,6.12,.13);
  const shade=softSpot(portrait,0,.021,0,1.53,1.31,.68);
  softSpot(portrait,.508,.011,.828,.6,.564,.48);
  softSpot(portrait,-.54,.012,.424,.66,.69,.46);
  const scan=sensing(portrait,figure.robot,figure.travel);
  const display=studies(scene,car,figure.sensor);
  const lidar=group(portrait);
  const rest=figure.sensor.position.clone();
  const walk=walker(lidar);
  return {
    head:figure.head,eyes:figure.eyes,robot:figure.robot,lidar,
    select(id){
      portrait.visible=!id||id==='embodied';
      display.select(portrait.visible?'':id);
    },
    update(sec,progress,studyTime){
      if(!portrait.visible){display.update(studyTime);return}
      figure.pose(sec,progress);
      shade.position.x=figure.robot.position.x;
      shade.position.z=figure.robot.position.z;
      shade.rotation.z=figure.robot.rotation.y;
      lidar.position.copy(base).add(figure.sensor.position).sub(rest);
      const t=progress===null?sec%22:progress*11;
      walk(t);
      scan(t);
    }
  };
}
