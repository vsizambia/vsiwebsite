import {NextResponse} from "next/server";
import {pool} from "../../../../lib/db";

export async function GET(request){
  try{
    const qs=new URL(request.url).searchParams;
    const from=qs.get("from"),to=qs.get("to"),programme=qs.get("programme");
    const conditions=["e.archived_at IS NULL","e.public_visible=TRUE","e.public_approved=TRUE","e.start_date IS NOT NULL"];
    const values=[];
    if(from){values.push(from);conditions.push("e.start_date >= $"+values.length);}
    if(to){values.push(to);conditions.push("e.start_date <= $"+values.length);}
    if(programme){values.push(programme);conditions.push("c.programme_code = $"+values.length);}
    const r=await pool.query(`SELECT e.id,e.activity_code,e.public_title,e.public_summary,e.public_description,e.start_date,e.end_date,e.start_time,e.end_time,e.public_venue,e.public_location,e.public_delivery_method,e.public_partner_names,e.public_contact,e.implementation_status,e.target_female_children,e.target_male_children,e.target_female_youth,e.target_male_youth,e.target_female_adults,e.target_male_adults,c.activity,c.programme,c.programme_code,c.project FROM vsi_2027_activity_events e JOIN vsi_2027_activity_catalogue c ON c.activity_code=e.activity_code WHERE ${conditions.join(" AND ")} ORDER BY e.start_date,e.start_time NULLS FIRST,e.id`,values);
    return NextResponse.json({events:r.rows});
  }catch(error){console.error("Public 2027 calendar GET failed:",error);return NextResponse.json({error:"The 2027 activity calendar is temporarily unavailable."},{status:500});}
}
