import {NextResponse} from "next/server";
import {pool} from "../../../../lib/db";
import {isAdminAuthenticated} from "../../../../lib/admin-auth";

const unauthorized=()=>NextResponse.json({error:"Admin authentication required."},{status:401});
const statuses=new Set(["planned","approved","in_progress","completed","delayed","cancelled"]);
const clean=value=>typeof value==="string"?value.trim():value===undefined?null:value;
const list=value=>Array.isArray(value)?value.map(clean).filter(Boolean):typeof value==="string"?value.split(/[\n,]/).map(x=>x.trim()).filter(Boolean):[];
const dateValue=value=>value?String(value).slice(0,10):null;
const timeValue=value=>value?String(value).slice(0,5):null;

function eventValues(body){
  const status=clean(body.implementationStatus)||"planned";
  return {
    activityCode:clean(body.activityCode),
    eventTitle:clean(body.eventTitle),
    internalNotes:clean(body.internalNotes),
    needsAssessment:clean(body.needsAssessment),
    resourceAssessment:clean(body.resourceAssessment),
    startDate:dateValue(body.startDate),
    endDate:dateValue(body.endDate),
    startTime:timeValue(body.startTime),
    endTime:timeValue(body.endTime),
    venue:clean(body.venue),province:clean(body.province),district:clean(body.district),
    constituency:clean(body.constituency),ward:clean(body.ward),
    deliveryMethod:clean(body.deliveryMethod),responsibleTeam:clean(body.responsibleTeam),
    targetParticipants:body.targetParticipants===""||body.targetParticipants==null?null:Number(body.targetParticipants),
    targetFemaleChildren:body.targetFemaleChildren===""||body.targetFemaleChildren==null?0:Number(body.targetFemaleChildren),targetMaleChildren:body.targetMaleChildren===""||body.targetMaleChildren==null?0:Number(body.targetMaleChildren),
    targetFemaleYouth:body.targetFemaleYouth===""||body.targetFemaleYouth==null?0:Number(body.targetFemaleYouth),targetMaleYouth:body.targetMaleYouth===""||body.targetMaleYouth==null?0:Number(body.targetMaleYouth),
    targetFemaleAdults:body.targetFemaleAdults===""||body.targetFemaleAdults==null?0:Number(body.targetFemaleAdults),targetMaleAdults:body.targetMaleAdults===""||body.targetMaleAdults==null?0:Number(body.targetMaleAdults),
    partnerNames:list(body.partnerNames),
    implementationStatus:status,
    publicVisible:Boolean(body.publicVisible),
    publicApproved:Boolean(body.publicApproved),
    publicTitle:clean(body.publicTitle),publicSummary:clean(body.publicSummary),
    publicDescription:clean(body.publicDescription),publicVenue:clean(body.publicVenue),
    publicLocation:clean(body.publicLocation),publicDeliveryMethod:clean(body.publicDeliveryMethod),
    publicPartnerNames:list(body.publicPartnerNames),publicContact:clean(body.publicContact)
  };
}
function validate(v){
  if(!v.activityCode||!v.eventTitle)return "Select a 2027 catalogue activity and enter an event title.";
  if(!statuses.has(v.implementationStatus))return "Select a valid implementation status.";
  if(v.targetParticipants!==null&&(!Number.isInteger(v.targetParticipants)||v.targetParticipants<0))return "Participant target must be a whole number of zero or more.";
  const disaggregated=[v.targetFemaleChildren,v.targetMaleChildren,v.targetFemaleYouth,v.targetMaleYouth,v.targetFemaleAdults,v.targetMaleAdults];
  if(disaggregated.some(n=>!Number.isInteger(n)||n<0))return "Each age- and sex-disaggregated participant target must be a whole number of zero or more.";
  const participantTotal=disaggregated.reduce((sum,n)=>sum+n,0);
  if(v.targetParticipants!==null&&v.targetParticipants!==participantTotal)return "The total participant target must equal the sum of the six age- and sex-disaggregated targets.";
  v.targetParticipants=participantTotal;
  if(v.startDate&&v.endDate&&v.endDate<v.startDate)return "The end date cannot be earlier than the start date.";
  if(v.publicApproved&&(!v.publicVisible||!v.startDate||!v.publicTitle||!v.publicSummary))return "To approve public publication, enable public visibility and provide a start date, public title and public summary.";
  return null;
}
const columns=[
  "activity_code","event_title","internal_notes","needs_assessment","resource_assessment",
  "start_date","end_date","start_time","end_time","venue","province","district","constituency","ward",
  "delivery_method","responsible_team","target_participants","target_female_children","target_male_children","target_female_youth","target_male_youth","target_female_adults","target_male_adults","partner_names","implementation_status",
  "public_visible","public_approved","public_title","public_summary","public_description","public_venue",
  "public_location","public_delivery_method","public_partner_names","public_contact"
];
function params(v){return [
  v.activityCode,v.eventTitle,v.internalNotes,v.needsAssessment,v.resourceAssessment,v.startDate,v.endDate,
  v.startTime,v.endTime,v.venue,v.province,v.district,v.constituency,v.ward,v.deliveryMethod,v.responsibleTeam,
  v.targetParticipants,v.targetFemaleChildren,v.targetMaleChildren,v.targetFemaleYouth,v.targetMaleYouth,v.targetFemaleAdults,v.targetMaleAdults,v.partnerNames,v.implementationStatus,v.publicVisible,v.publicApproved,v.publicTitle,
  v.publicSummary,v.publicDescription,v.publicVenue,v.publicLocation,v.publicDeliveryMethod,v.publicPartnerNames,v.publicContact
];}

export async function GET(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const [plan,events]=await Promise.all([
      pool.query(`SELECT c.directorate,c.programme_code,c.programme,c.project_code,c.project,c.activity_code,c.activity,c.sdgs,c.au_agenda_2063,c.zambia_8ndp_alignment,w.annual_target,w.target_quantity,w.target_unit,w.quarterly_focus,w.measurement_notes FROM vsi_2027_annual_work_plan w JOIN vsi_2027_activity_catalogue c ON c.activity_code=w.activity_code WHERE c.active=TRUE ORDER BY c.directorate,c.programme_code,c.project_code,c.activity_code`),
      pool.query(`SELECT e.*,c.activity,c.programme,c.programme_code,c.project,c.directorate FROM vsi_2027_activity_events e JOIN vsi_2027_activity_catalogue c ON c.activity_code=e.activity_code WHERE e.archived_at IS NULL ORDER BY e.start_date NULLS LAST,e.created_at DESC`)
    ]);
    return NextResponse.json({activities:plan.rows,events:events.rows});
  }catch(error){console.error("2027 work plan GET failed:",error);return NextResponse.json({error:"Unable to load the 2027 Work Plan and activity schedule."},{status:500});}
}

export async function POST(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const v=eventValues(await request.json()),problem=validate(v);
    if(problem)return NextResponse.json({error:problem},{status:400});
    const allowed=await pool.query("SELECT 1 FROM vsi_2027_annual_work_plan WHERE activity_code=$1",[v.activityCode]);
    if(!allowed.rowCount)return NextResponse.json({error:"Choose an activity included in the approved 2027 Annual Work Plan."},{status:400});
    const placeholders=columns.map((_,i)=>"$"+(i+1)).join(",");
    const r=await pool.query(`INSERT INTO vsi_2027_activity_events (${columns.join(",")}) VALUES (${placeholders}) RETURNING id,activity_code,event_title,implementation_status,start_date,end_date,public_visible,public_approved`,params(v));
    return NextResponse.json({event:r.rows[0]},{status:201});
  }catch(error){console.error("2027 event POST failed:",error);return NextResponse.json({error:"Unable to create the 2027 activity event."},{status:500});}
}

export async function PUT(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const body=await request.json();
    if(body.action==="update_plan"){
      const activityCode=clean(body.activityCode);
      const annualTarget=clean(body.annualTarget);
      const quarterlyFocus=body.quarterlyFocus;
      if(!activityCode||typeof annualTarget!=="string"||!annualTarget)return NextResponse.json({error:"An annual target is required."},{status:400});
      if(!quarterlyFocus||typeof quarterlyFocus!=="object"||Array.isArray(quarterlyFocus)||["Q1","Q2","Q3","Q4"].some(q=>typeof quarterlyFocus[q]!=="string"))return NextResponse.json({error:"Enter a valid priority for each quarter."},{status:400});
      const r=await pool.query("UPDATE vsi_2027_annual_work_plan SET annual_target=$2,quarterly_focus=$3,updated_at=NOW() WHERE activity_code=$1 RETURNING activity_code,annual_target,quarterly_focus",[activityCode,annualTarget,quarterlyFocus]);
      if(!r.rowCount)return NextResponse.json({error:"Annual work plan activity not found."},{status:404});
      return NextResponse.json({activity:r.rows[0]});
    }
    const id=Number(body.id),v=eventValues(body),problem=validate(v);
    if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:"A valid event ID is required."},{status:400});
    if(problem)return NextResponse.json({error:problem},{status:400});
    const allowed=await pool.query("SELECT 1 FROM vsi_2027_annual_work_plan WHERE activity_code=$1",[v.activityCode]);
    if(!allowed.rowCount)return NextResponse.json({error:"Choose an activity included in the approved 2027 Annual Work Plan."},{status:400});
    const assignments=columns.map((column,i)=>column+"=$"+(i+1)).join(",");
    const r=await pool.query(`UPDATE vsi_2027_activity_events SET ${assignments},updated_at=NOW() WHERE id=$${columns.length+1} AND archived_at IS NULL RETURNING id,activity_code,event_title,implementation_status,start_date,end_date,public_visible,public_approved`,[...params(v),id]);
    if(!r.rowCount)return NextResponse.json({error:"Activity event not found."},{status:404});
    return NextResponse.json({event:r.rows[0]});
  }catch(error){console.error("2027 event PUT failed:",error);return NextResponse.json({error:"Unable to update the 2027 activity event."},{status:500});}
}

export async function DELETE(request){
  if (!(await isAdminAuthenticated(request)))return unauthorized();
  try{
    const body=await request.json(),id=Number(body.id);
    if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:"A valid event ID is required."},{status:400});
    const r=await pool.query("UPDATE vsi_2027_activity_events SET archived_at=NOW(),updated_at=NOW(),public_visible=FALSE,public_approved=FALSE WHERE id=$1 AND archived_at IS NULL RETURNING id",[id]);
    if(!r.rowCount)return NextResponse.json({error:"Activity event not found."},{status:404});
    return NextResponse.json({ok:true,id:r.rows[0].id});
  }catch(error){console.error("2027 event archive failed:",error);return NextResponse.json({error:"Unable to archive the activity event."},{status:500});}
}
