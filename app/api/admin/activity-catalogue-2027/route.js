import {NextResponse} from "next/server";
import {pool} from "../../../../lib/db";
import {isAdminAuthenticated} from "../../../../lib/admin-auth";

const unauthorized=()=>NextResponse.json({error:"Admin authentication required."},{status:401});
const allowedDirectorates=["Directorate of Programmes","Directorate of Finance and Administration"];
const clean=value=>typeof value==="string"?value.trim():value??null;
function values(body){
  return {
    directorate:clean(body.directorate),programmeCode:clean(body.programmeCode),programme:clean(body.programme),
    projectCode:clean(body.projectCode),project:clean(body.project),activityCode:clean(body.activityCode),
    activity:clean(body.activity),sdgs:clean(body.sdgs),au:clean(body.auAgenda2063),ndp:clean(body.zambia8NdpAlignment)
  };
}
function validate(v){
  if(!allowedDirectorates.includes(v.directorate))return "Select one of the two approved 2027 directorates.";
  if(!v.programmeCode||!v.programme||!v.projectCode||!v.project||!v.activityCode||!v.activity)return "Programme, project and activity codes and names are required.";
  if(!v.programmeCode.endsWith("-27")||!v.projectCode.includes("-27-")||!v.activityCode.includes("-27-"))return "All 2027 catalogue codes must carry the 27 year marker.";
  return null;
}
export async function GET(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const active=new URL(request.url).searchParams.get("active");
    const params=[];let where="";
    if(active!==null){params.push(active!=="false");where=" WHERE active=$1";}
    const r=await pool.query(`SELECT id,directorate,programme_code,programme,project_code,project,activity_code,activity,sdgs,au_agenda_2063,zambia_8ndp_alignment,active,created_at,updated_at FROM vsi_2027_activity_catalogue${where} ORDER BY directorate,programme_code,project_code,activity_code`,params);
    return NextResponse.json({activities:r.rows});
  }catch(e){console.error("2027 catalogue GET failed:",e);return NextResponse.json({error:"Unable to load the 2027 VSI Activity Catalogue."},{status:500});}
}
export async function POST(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const v=values(await request.json()),problem=validate(v);if(problem)return NextResponse.json({error:problem},{status:400});
    const r=await pool.query(`INSERT INTO vsi_2027_activity_catalogue (directorate,programme_code,programme,project_code,project,activity_code,activity,sdgs,au_agenda_2063,zambia_8ndp_alignment) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,[v.directorate,v.programmeCode,v.programme,v.projectCode,v.project,v.activityCode,v.activity,v.sdgs,v.au,v.ndp]);
    return NextResponse.json({activity:r.rows[0]},{status:201});
  }catch(e){if(e.code==="23505")return NextResponse.json({error:"That 2027 activity code already exists."},{status:409});console.error("2027 catalogue POST failed:",e);return NextResponse.json({error:"Unable to add the 2027 activity."},{status:500});}
}
export async function PUT(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const b=await request.json(),id=Number(b.id),v=values(b),problem=validate(v);if(!id)return NextResponse.json({error:"Activity ID is required."},{status:400});if(problem)return NextResponse.json({error:problem},{status:400});
    const r=await pool.query(`UPDATE vsi_2027_activity_catalogue SET directorate=$1,programme_code=$2,programme=$3,project_code=$4,project=$5,activity_code=$6,activity=$7,sdgs=$8,au_agenda_2063=$9,zambia_8ndp_alignment=$10,updated_at=NOW() WHERE id=$11 RETURNING *`,[v.directorate,v.programmeCode,v.programme,v.projectCode,v.project,v.activityCode,v.activity,v.sdgs,v.au,v.ndp,id]);
    if(!r.rowCount)return NextResponse.json({error:"2027 activity not found."},{status:404});
    return NextResponse.json({activity:r.rows[0]});
  }catch(e){if(e.code==="23505")return NextResponse.json({error:"That 2027 activity code already exists."},{status:409});console.error("2027 catalogue PUT failed:",e);return NextResponse.json({error:"Unable to update the 2027 activity."},{status:500});}
}
export async function DELETE(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const {id}=await request.json(),r=await pool.query("DELETE FROM vsi_2027_activity_catalogue WHERE id=$1 RETURNING id,activity_code",[Number(id)]);
    if(!r.rowCount)return NextResponse.json({error:"2027 activity not found."},{status:404});
    return NextResponse.json({ok:true,...r.rows[0]});
  }catch(e){console.error("2027 catalogue DELETE failed:",e);return NextResponse.json({error:"Unable to delete the 2027 activity."},{status:500});}
}
