import { NextResponse } from "next/server";

export const runtime = "nodejs";

const whatsappContact = "VSI WhatsApp Number: 0767669186 — https://wa.me/260767669186";

const answers = [
  {
    test: /\b(who are you|what is vsi|about vsi|organisation|organization)\b/i,
    reply: "Visionary Students Initiative (VSI) is a Zambian youth-led organisation working to place students and young people at the centre of national development through advocacy, leadership, research, innovation and community engagement. Explore the website: https://www.vsizambia.org/discover",
  },
  {
    test: /\b(vision|mission|purpose|mandate|objective|aim)\b/i,
    reply: "You can read VSI’s published vision, mission and organisational direction on the Discover VSI page: https://www.vsizambia.org/discover. I’ll avoid paraphrasing details that are not confirmed in the information available to me.",
  },
  {
    test: /\b(programme|program|project|pillar|areas of work|what does vsi do)\b/i,
    reply: "VSI’s public programme areas include education and support for orphans and vulnerable children (OVC); environmental action; mental health and suicide prevention; substance-use prevention; civic education and national values; and countering financial crimes, including financial terrorism and anti-money-laundering awareness. Details: https://www.vsizambia.org/programmes",
  },
  {
    test: /\b(volunteer|volunteering|join|joining|serve with|volunteer application|apply to volunteer)\b/i,
    reply: "To explore volunteering with VSI, visit https://www.vsizambia.org/volunteer. The official volunteer application form is available at https://www.vsizambia.org/volunteer/apply. Please use the official form for applications; this chat cannot register you or change volunteer records.",
  },
  {
    test: /\b(recruit|recruitment|vacanc|job|employment|career|content creator|programmes officer|programs officer)\b/i,
    reply: `For recruitment information, please check VSI’s official website and published notices. I cannot confirm whether a particular position is currently open or check an application. You can contact the secretariat at vsizambia@gmail.com or ${whatsappContact}.`,
  },
  {
    test: /\b(calendar|event|activity|schedule|when is|2027)\b/i,
    reply: "VSI’s published activity calendar is available here: https://www.vsizambia.org/calendar/2027. Please check the calendar page for the latest published activity details.",
  },
  {
    test: /\b(training|on-campus|elearning|e-learning|course|learn|module)\b/i,
    reply: "VSI’s on-campus training and learning resources are available at https://www.vsizambia.org/elearning. Please refer to that page for the modules and programme information currently published.",
  },
  {
    test: /\b(partner|partnership|collaborat|work with vsi|organisation interested|organization interested)\b/i,
    reply: "Thank you for your interest in working with VSI. You can view the public partnership information at https://www.vsizambia.org/partners. For a partnership enquiry, contact the secretariat at vsizambia@gmail.com.",
  },
  {
    test: /\b(news|article|update|announcement|press|media)\b/i,
    reply: "You can find VSI’s published news and updates at https://www.vsizambia.org/news.",
  },
  {
    test: /\b(contact|email|phone|telephone|call|address|office|where are you|visit|whatsapp)\b/i,
    reply: `You can contact the VSI secretariat by email at vsizambia@gmail.com. ${whatsappContact}. Office address: Plot No. 9173, Ben Bella Road, Peace Embassy Building, 1st Floor, Lusaka, Zambia.`,
  },
  {
    test: /\b(facebook|instagram|youtube|linkedin|social media|socials)\b/i,
    reply: "Follow VSI through its official channels: Facebook https://web.facebook.com/vsizambia; Instagram https://www.instagram.com/vsizambia; YouTube https://www.youtube.com/@vsizambia; LinkedIn https://www.linkedin.com/in/visionary-students-initiative-vsi-0a4472382/.",
  },
  {
    test: /\b(privacy|data protection|personal data|legal status|registration status)\b/i,
    reply: "VSI’s published policy and organisational information is available on the website: Privacy Policy https://www.vsizambia.org/privacy-policy; Data Protection Policy https://www.vsizambia.org/data-protection; Legal Status https://www.vsizambia.org/legal-status. For clarification, contact the secretariat.",
  },
  {
    test: /\b(safeguard|abuse|violence|child at risk|immediate danger|harm|exploitation)\b/i,
    reply: `If someone is in immediate danger, contact the appropriate local emergency or protection services. For an organisational concern involving VSI, use the official secretariat channels: vsizambia@gmail.com or ${whatsappContact}. Please do not share sensitive case details in this chat. I cannot investigate or manage safeguarding reports.`,
  },
];

function answerQuestion(question) {
  const match = answers.find((item) => item.test.test(question));
  if (match) return match.reply;
  return `I can help with public information about VSI, including our organisation, programmes, volunteering, recruitment notices, activity calendar, training, partnerships, news and contact details. I don’t have confirmed information for that specific question. Please explore https://www.vsizambia.org or contact the secretariat at vsizambia@gmail.com or ${whatsappContact}.`;
}

export async function POST(request) {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
    }

    const body = await request.json();
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 8) {
      return NextResponse.json({ error: "Please send a shorter conversation." }, { status: 400 });
    }

    const lastMessage = body.messages[body.messages.length - 1];
    const question = typeof lastMessage?.content === "string" ? lastMessage.content.trim().slice(0, 1200) : "";
    if (!question || lastMessage?.role !== "user") {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }

    return NextResponse.json({ reply: answerQuestion(question) });
  } catch {
    return NextResponse.json({ error: "The assistant is temporarily unavailable. Please try again shortly." }, { status: 500 });
  }
}
