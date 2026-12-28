import {NextResponse} from 'next/server';import {estimate,normalizeWorkload} from '@/lib/engine';
export async function POST(req:Request){try{const w=normalizeWorkload(await req.json());return NextResponse.json({workload:w,estimate:estimate(w)})}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Invalid workload'},{status:400})}}
