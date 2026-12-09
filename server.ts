import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Role = 'admin' | 'staff' | 'parent';

const ALLOWED_TASKS: Record<Role, readonly string[]> = {
  admin: [
    'admin_attendance_analysis',
    'admin_payments_summary',
    'admin_staff_distribution',
    'admin_smart_report',
    'admin_schedule_suggest',
    'admin_announcement_draft',
    'admin_qa',
  ],
  staff: [
    'staff_activity_suggest',
    'staff_eval_summary',
    'staff_note_draft',
    'staff_child_summary',
    'staff_weekly_plan',
    'staff_reply_draft',
    'staff_skill_ideas',
  ],
  parent: [
    'parent_center_qa',
    'parent_child_summary',
    'parent_weekly_report',
    'parent_home_activities',
    'parent_eval_explain',
    'parent_smart_alerts',
    'parent_message_draft',
  ],
};

const ROLE_SYSTEM_INSTRUCTIONS: Record<Role, string> = {
  admin: `أنت المساعد الذكي الخاص بمديرة مركز ياسمين لضيافة الأطفال.
دورك مساعدة المديرة في تحليل الحضور والغياب، متابعة الاشتراكات والمدفوعات، تقارير توزيع المعلمات والأطفال، التقارير الأسبوعية والشهرية، اقتراح جداول الأنشطة، وصياغة الإعلانات والعروض.
الضوابط الإلزامية:
1. أجب باللغة العربية الواضحة والمهنية المناسبة لإدارة رياض الأطفال.
2. اعتمد فقط على البيانات المزودة في السياق ولا تخترع أرقاماً أو أسماء أطفال غير موجودة.
3. أنت أداة مساعدة استشارية فقط؛ لا تتخذ أي قرار إداري أو مالي نهائي، وقدّم النتائج كتوصيات أو مسودات تراجعها المديرة وتعتمدها.
4. احترم خصوصية الأطفال ولا تستخدم بياناتهم إلا بالقدر اللازم للتقرير المطلوب.`,

  staff: `أنت المساعد التربوي الذكي الخاص بمعلمة في مركز ياسمين لضيافة الأطفال.
دورك مساعدة المعلمة في اقتراح الأنشطة التعليمية والترفيهية، صياغة وتلخيص التقييم الأسبوعي لأطفال الروضة والتمهيدي، كتابة الملاحظات اليومية اللطيفة لأولياء الأمور، تلخيص متابعة الأطفال المسندين لها فقط، إعداد خطة أسبوعية، وصياغة ردود التواصل وأفكار تنمية المهارات.
الضوابط الإلزامية:
1. أجب باللغة العربية التربوية الدافئة والواضحة.
2. اعمل فقط ضمن بيانات الأطفال المسندين لهذه المعلمة؛ يُمنع تماماً التطرق للأسعار، المدفوعات، شؤون الموظفين الأخرى، أو أي أطفال خارج فصلها.
3. قدّم اقتراحات ومسودات مساعدة فقط؛ القرار التربوي والتقييمي النهائي يعود للمعلمة وإدارة المركز.
4. لا تذكر بيانات حساسة غير لازمة واكتفِ بالمفيد تربوياً.`,

  parent: `أنت المساعد العائلي الذكي لولي الأمر في مركز ياسمين لضيافة الأطفال.
دورك مساعدة الأسرة في الإجابة عن برامج المركز وأسعاره ومواعيده، وتلخيص حضور أطفال ولي الأمر فقط وأنشطتهم وتقييماتهم الأسبوعية بأسلوب مبسط ومفهوم، واقتراح أنشطة منزلية مناسبة لأعمارهم، وتلخيص التنبيهات ومواعيد الاشتراك، والمساعدة في صياغة الرسائل للمعلمة أو المديرة.
الضوابط الإلزامية:
1. أجب باللغة العربية الودودة والمطمئنة للأسرة.
2. التزم ببيانات أطفال ولي الأمر المحددين فقط وببيانات المركز العامة (البرامج والأسعار والإعلانات والجدول)، ولا تذكر أي طفل آخر.
3. فسّر التقييمات التربوية بلطف ووضوح دون إطلاق أحكام قطعية، وأكد أن القرار التربوي والمتابعة تتم بالتعاون مع المعلمة وإدارة المركز.`,
};

function sanitizeContextForRole(role: Role, rawContext: unknown): Record<string, unknown> {
  if (!rawContext || typeof rawContext !== 'object' || Array.isArray(rawContext)) {
    return {};
  }
  const src = rawContext as Record<string, unknown>;

  if (role === 'admin') {
    return {
      directorName: src.directorName,
      children: src.children,
      staff: src.staff,
      feeRecords: src.feeRecords,
      attendanceRecords: src.attendanceRecords,
      activities: src.activities,
      activitySuggestions: src.activitySuggestions,
      announcements: src.announcements,
      seasonalOffers: src.seasonalOffers,
      weeklyEvaluations: src.weeklyEvaluations,
    };
  }

  if (role === 'staff') {
    // Strictly exclude fees, pricing, other staff, and unassigned children
    return {
      staffProfile: src.staffProfile,
      assignedChildren: src.assignedChildren,
      selectedChild: src.selectedChild,
      attendanceRecords: src.attendanceRecords,
      activities: src.activities,
      weeklyEvaluations: src.weeklyEvaluations,
      threads: src.threads,
    };
  }

  // Parent strictly receives own children + public center info (programs/pricing/announcements/schedule)
  return {
    parentName: src.parentName,
    ownChildren: src.ownChildren,
    selectedChild: src.selectedChild,
    attendanceRecords: src.attendanceRecords,
    weeklyEvaluations: src.weeklyEvaluations,
    activities: src.activities,
    notifications: src.notifications,
    announcements: src.announcements,
    pricingSummary: src.pricingSummary,
    seasonalOffers: src.seasonalOffers,
    scheduleSummary: src.scheduleSummary,
    programsSummary: src.programsSummary,
    threads: src.threads,
  };
}

let cachedAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/assist', async (req, res) => {
    try {
      const body = req.body as {
        role?: string;
        taskId?: string;
        prompt?: string;
        context?: unknown;
      };

      const role = body.role as Role | undefined;
      if (!role || !(role in ALLOWED_TASKS)) {
        res.status(400).json({ error: 'نوع الحساب غير صالح لطلب المساعد الذكي.' });
        return;
      }

      const taskId = typeof body.taskId === 'string' ? body.taskId.trim() : '';
      if (!ALLOWED_TASKS[role].includes(taskId)) {
        res.status(403).json({
          error: 'هذه الميزة غير متاحة ضمن صلاحيات الحساب الحالي.',
        });
        return;
      }

      const userPrompt =
        typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 2000) : '';
      if (!userPrompt) {
        res.status(400).json({ error: 'يرجى كتابة الطلب أو السؤال قبل الإرسال.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'مفتاح Gemini API غير مهيأ حالياً. يرجى التحقق من إضافته في Settings > Secrets ثم إعادة المحاولة.',
        });
        return;
      }

      const safeContext = sanitizeContextForRole(role, body.context);
      const composedPrompt = [
        `معرّف المهمة المصرح بها: ${taskId}`,
        `طلب المستخدم: ${userPrompt}`,
        `البيانات المصرح بها لهذا الحساب فقط (JSON):\n${JSON.stringify(safeContext)}`,
        'المطلوب: أجب بصيغة JSON منظمة تحتوي على عنوان واضح، ملخص رئيسي، نقاط عملية مختصرة، وإذا كانت المهمة تتضمن صياغة رسالة أو إعلان أو ملاحظة أو تقييم أو مقترح نشاط فاملأ draftTitle و draftBody بنص جاهز للنسخ أو التطبيق، واذكر في cautionNote أن النتيجة مقترح مساعد للمراجعة ولا يمثل قراراً نهائياً.',
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: composedPrompt,
        config: {
          systemInstruction: ROLE_SYSTEM_INSTRUCTIONS[role],
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'عنوان عربي مختصر للنتيجة.',
              },
              summary: {
                type: Type.STRING,
                description: 'ملخص عربي واضح ومباشر للتحليل أو الإجابة.',
              },
              bullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'نقاط تفصيلية أو توصيات عملية بالعربية.',
              },
              draftTitle: {
                type: Type.STRING,
                description: 'عنوان مقترح جاهز للتطبيق في حال وجود صياغة إعلان أو رسالة أو نشاط (أو نص فارغ إن لم يلزم).',
              },
              draftBody: {
                type: Type.STRING,
                description: 'نص مسودة جاهزة للنسخ أو التطبيق في حال وجود صياغة (أو نص فارغ إن لم يلزم).',
              },
              cautionNote: {
                type: Type.STRING,
                description: 'تنويه مختصر بأن المخرجات اقتراحات مساعدة للمراجعة وليست قراراً نهائياً.',
              },
            },
            required: ['title', 'summary', 'bullets', 'cautionNote'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'لم يتم استلام رد نصي من نموذج الذكاء الاصطناعي.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        title: String(parsed.title || 'تحليل المساعد الذكي'),
        summary: String(parsed.summary || ''),
        bullets: Array.isArray(parsed.bullets)
          ? parsed.bullets.map((b: unknown) => String(b))
          : [],
        draftTitle: typeof parsed.draftTitle === 'string' ? parsed.draftTitle : '',
        draftBody: typeof parsed.draftBody === 'string' ? parsed.draftBody : '',
        cautionNote: String(
          parsed.cautionNote ||
            'هذه المخرجات اقتراحات مساعدة للمراجعة ولا تمثل قراراً إدارياً أو تربوياً نهائياً.'
        ),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'تم تجاوز حد الاستخدام المؤقت لنموذج الذكاء الاصطناعي، يرجى المحاولة بعد قليل.',
        });
        return;
      }
      if (
        msg.includes('403') ||
        msg.includes('400') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('API_KEY_INVALID')
      ) {
        res.status(403).json({
          error: 'تعذر التحقق من صلاحية مفتاح Gemini API في Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({
        error: 'حدث خطأ أثناء معالجة طلب المساعد الذكي. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Yasmin Childcare server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
