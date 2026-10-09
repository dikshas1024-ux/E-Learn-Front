(function () {
    function subject(config) {
        return Object.assign({ tags: [] }, config);
    }

    const performanceBands = [
        { min: 90, max: 100, label: 'Excellent', note: 'You are operating with a very secure command of the topic.' },
        { min: 80, max: 89, label: 'Outstanding', note: 'You show strong understanding with only a few gaps to polish.' },
        { min: 70, max: 79, label: 'Very Good', note: 'You have a reliable grip on the subject and can improve with revision.' },
        { min: 60, max: 69, label: 'Strong', note: 'Your base is good, and targeted practice can push you into higher bands.' },
        { min: 50, max: 59, label: 'Good Progress', note: 'You are moving forward but still need reinforcement on key concepts.' },
        { min: 40, max: 49, label: 'Average', note: 'You need more guided review to convert partial understanding into confidence.' },
        { min: 30, max: 39, label: 'Needs Improvement', note: 'Your fundamentals are visible, but there are several weak spots to fix.' },
        { min: 20, max: 29, label: 'Weak Foundation', note: 'Please revisit basics before taking on advanced questions.' },
        { min: 10, max: 19, label: 'Serious Support Needed', note: 'You should rebuild the chapter step by step with notes and examples.' },
        { min: 0, max: 9, label: 'Restart With Basics', note: 'Begin from the most basic ideas and attempt guided revision first.' }
    ];

    const scheduleDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const timeSlots = [
        '08:00 AM - 09:00 AM',
        '10:00 AM - 11:00 AM',
        '12:00 PM - 01:00 PM',
        '03:00 PM - 04:00 PM',
        '05:00 PM - 06:00 PM',
        '07:00 PM - 08:00 PM'
    ];

    const courses = [];

    courses.push(
        {
            id: '11th',
            title: '11th',
            subtitle: 'Senior secondary foundation track',
            description: 'The 11th course track in E-LEARN FRONT builds confidence across school-level science, language, and analytical subjects so students can move into board preparation with clarity.',
            resources: [
                { type: 'Videos', title: 'Micro revision clips', description: 'Short recap videos for chapter review will expand course by course.' },
                { type: 'Notes', title: 'Exam-ready notes', description: 'Crisp notes will be released in printable chunks for fast revision.' },
                { type: 'PDFs', title: 'Download packs', description: 'Chapter summaries, worksheets, and concept maps are listed as upcoming downloads.' }
            ],
            subjects: [
                subject({ id: 'physics-foundations', title: 'Physics Foundations', status: 'available', overview: 'Physics Foundations explains how motion, force, heat, and energy work in the world around us.', meaning: 'the scientific base students use to understand how the physical world behaves', coreFocus: 'motion, force, energy, and measurement through everyday scientific situations', importance: 'scientific reasoning and confidence with structured problem solving', primaryTheme: 'physical laws, observations, and numerical relationships', skillGain: 'numerical reasoning and evidence-based observation', application: 'analysing motion, electricity, heat, and simple laboratory findings', outcome: 'explaining core laws clearly and solving guided problems with confidence', resource: 'formula sheets, short concept videos, and worked examples', studyTip: 'connecting every law with a diagram, a unit, and one solved example', futurePath: 'future science courses, engineering interests, and entrance preparation', tags: ['Motion', 'Energy', 'Measurement'] }),
                subject({ id: 'mathematics-core', title: 'Mathematics Core', status: 'available', overview: 'Mathematics Core strengthens algebra, trigonometry, and logical thinking for higher classes.', meaning: 'the quantitative base students need to read patterns and solve structured academic problems', coreFocus: 'algebraic expressions, functions, equations, and trigonometric reasoning', importance: 'logical accuracy and step-by-step analytical confidence', primaryTheme: 'patterns, quantities, proof, and problem solving', skillGain: 'calculation fluency and disciplined reasoning', application: 'solving equations, modelling values, and checking numerical consistency', outcome: 'breaking complex problems into ordered mathematical steps', resource: 'practice sheets, theorem notes, and guided video drills', studyTip: 'writing each step neatly and revisiting mistakes with a correction notebook', futurePath: 'board exams, quantitative entrance tests, and technical study routes', tags: ['Algebra', 'Functions', 'Trigonometry'] }),
                subject({ id: 'english-communication', title: 'English Communication', status: 'available', overview: 'English Communication improves reading, writing, grammar, and confident expression.', meaning: 'the language skill students use to understand, present, and communicate ideas clearly', coreFocus: 'reading comprehension, grammar accuracy, vocabulary growth, and writing structure', importance: 'clarity in expression and confidence in academic communication', primaryTheme: 'language comprehension, written expression, and meaningful communication', skillGain: 'structured writing and attentive reading', application: 'answer writing, presentations, debates, and comprehension practice', outcome: 'communicating ideas in a clear, polished, and audience-friendly manner', resource: 'sample passages, grammar notes, and writing templates', studyTip: 'reading one passage daily and rewriting answers in concise language', futurePath: 'stronger board performance, interviews, and professional communication', tags: ['Grammar', 'Writing', 'Reading'] }),
                subject({ id: 'chemistry-concepts', title: 'Chemistry Concepts', status: 'upcoming', overview: 'Chemistry Concepts introduces atoms, reactions, matter, and the behaviour of materials.', meaning: 'the study of substances and the changes they go through during reactions', coreFocus: 'atomic structure, bonding, states of matter, and reaction behaviour', importance: 'conceptual science readiness and accuracy in understanding materials', primaryTheme: 'composition, reaction patterns, and chemical properties', skillGain: 'careful observation and symbolic interpretation', application: 'balancing reactions, reading formulas, and understanding daily chemical changes', outcome: 'explaining why substances behave differently under different conditions', resource: 'reaction charts, chapter notes, and visual concept explainers', studyTip: 'grouping concepts into formulas, trends, and one practical example each', futurePath: 'medical, pharmacy, research, and higher science options', tags: ['Atoms', 'Reactions', 'Matter'] }),
                subject({ id: 'computer-science-basics', title: 'Computer Science Basics', status: 'upcoming', overview: 'Computer Science Basics introduces logic, coding ideas, and digital systems for beginners.', meaning: 'the foundation of digital thinking students need before deeper programming study', coreFocus: 'basic programming logic, data representation, and computing workflows', importance: 'digital confidence and logical sequencing in modern learning', primaryTheme: 'algorithms, systems, and structured digital problem solving', skillGain: 'logical flow design and computational thinking', application: 'writing simple code, tracing outputs, and understanding computer operations', outcome: 'turning a problem into a sequence a computer can process', resource: 'flowchart notes, beginner coding videos, and concept snapshots', studyTip: 'tracing each problem line by line before checking the final answer', futurePath: 'coding courses, software interests, and technology careers', tags: ['Logic', 'Coding', 'Algorithms'] }),
                subject({ id: 'economics-principles', title: 'Economics Principles', status: 'upcoming', overview: 'Economics Principles helps students understand choices, resources, markets, and demand.', meaning: 'the study of how people and systems use limited resources to make decisions', coreFocus: 'scarcity, demand, supply, production, and market behaviour', importance: 'decision-making awareness and sharper understanding of society and trade', primaryTheme: 'resources, incentives, and economic choices', skillGain: 'reasoning with cause, effect, and trade-offs', application: 'reading market changes, consumer choices, and policy discussions', outcome: 'explaining why prices, demand, and choices change over time', resource: 'concept maps, case notes, and chapter summaries', studyTip: 'relating each theory to one market example from daily life', futurePath: 'commerce streams, policy thinking, and management studies', tags: ['Markets', 'Demand', 'Choices'] })
            ]
        },
        {
            id: '12th',
            title: '12th',
            subtitle: 'Board readiness and advanced school track',
            description: 'The 12th track focuses on advanced concepts and exam readiness so learners can balance school performance, confidence, and next-step preparation.',
            resources: [
                { type: 'Videos', title: 'Board sprint sessions', description: 'Rapid lesson clips are aligned for last-mile revision and exam rehearsal.' },
                { type: 'Notes', title: 'Chapter end notes', description: 'Each note pack is organised around formulas, diagrams, and answer framing.' },
                { type: 'PDFs', title: 'Practice sets', description: 'Printable solved papers and topic drills are arranged as upcoming resources.' }
            ],
            subjects: [
                subject({ id: 'advanced-physics', title: 'Advanced Physics', status: 'available', overview: 'Advanced Physics covers deeper laws, modern applications, and numerical interpretation for 12th students.', meaning: 'the higher-level physics study students use to connect theory with measurable physical behaviour', coreFocus: 'electromagnetism, optics, modern physics, and advanced numerical reasoning', importance: 'board-level confidence and readiness for competitive science questions', primaryTheme: 'deeper physical principles and their measurable outcomes', skillGain: 'multi-step calculation and concept interpretation', application: 'solving circuit problems, optical cases, and modern physics scenarios', outcome: 'linking equations to real behaviour with precise conceptual clarity', resource: 'derivation notes, formula revision sheets, and rapid problem videos', studyTip: 'reviewing derivations, units, and one numerically solved example for every chapter', futurePath: 'engineering, physical science, and entrance-focused study paths', tags: ['Optics', 'Circuits', 'Modern Physics'] }),
                subject({ id: 'biology-systems', title: 'Biology Systems', status: 'available', overview: 'Biology Systems explains living processes, organ systems, genetics, and ecological links.', meaning: 'the science of living systems and the way biological structures perform together', coreFocus: 'cell processes, genetics, human systems, and ecology', importance: 'conceptual clarity for life sciences and observation-based understanding', primaryTheme: 'structure, function, inheritance, and biological balance', skillGain: 'diagram reading and process-based explanation', application: 'explaining body functions, heredity patterns, and ecosystem changes', outcome: 'describing living systems with accurate biological language', resource: 'diagram notes, labelled charts, and concise recap videos', studyTip: 'pairing every process with a diagram and a short cause-and-effect explanation', futurePath: 'medicine, biotechnology, nursing, and life science programs', tags: ['Genetics', 'Human Body', 'Ecology'] }),
                subject({ id: 'accountancy-practice', title: 'Accountancy Practice', status: 'available', overview: 'Accountancy Practice teaches how financial transactions are recorded and interpreted correctly.', meaning: 'the structured recording system used to track and explain financial events', coreFocus: 'journal entries, ledgers, statements, and accounting treatment', importance: 'financial discipline and confidence with commerce-based records', primaryTheme: 'recording, classifying, and summarising financial information', skillGain: 'accuracy, consistency, and numerical presentation', application: 'preparing books of accounts and understanding financial statements', outcome: 'recording business transactions in the correct accounting format', resource: 'format sheets, practical examples, and solved account problems', studyTip: 'practising formats repeatedly and checking narration with each transaction', futurePath: 'commerce degrees, finance roles, and professional accounting study', tags: ['Ledger', 'Journal', 'Statements'] }),
                subject({ id: 'organic-chemistry', title: 'Organic Chemistry', status: 'upcoming', overview: 'Organic Chemistry focuses on carbon compounds, reactions, and structured molecular understanding.', meaning: 'the branch of chemistry that studies carbon-based compounds and their reactions', coreFocus: 'hydrocarbons, functional groups, mechanisms, and organic reactions', importance: 'strong conceptual readiness for chemistry-intensive higher study', primaryTheme: 'carbon compounds, structure, and chemical transformation', skillGain: 'pattern recognition and reaction mapping', application: 'naming compounds, predicting reactions, and interpreting structures', outcome: 'connecting molecular structure with predictable reaction behaviour', resource: 'reaction flow maps, naming drills, and visual notes', studyTip: 'grouping chapters by functional group and tracking one signature reaction each', futurePath: 'medicine, chemical sciences, and applied laboratory fields', tags: ['Carbon', 'Reactions', 'Naming'] }),
                subject({ id: 'calculus-applications', title: 'Calculus and Applications', status: 'upcoming', overview: 'Calculus and Applications explores change, rates, slopes, and mathematical modelling.', meaning: 'the branch of mathematics used to study change and continuous behaviour', coreFocus: 'limits, derivatives, integrals, and application-based problem solving', importance: 'advanced quantitative thinking for higher mathematics and science', primaryTheme: 'change, accumulation, and mathematical modelling', skillGain: 'analytical depth and solution precision', application: 'solving slope, rate, area, and optimisation problems', outcome: 'interpreting changing quantities with methodical mathematical steps', resource: 'worked examples, formula pages, and concept walkthroughs', studyTip: 'linking every formula to a graph and a real application before memorising', futurePath: 'engineering, economics, data fields, and advanced science study', tags: ['Derivatives', 'Integrals', 'Graphs'] }),
                subject({ id: 'business-studies', title: 'Business Studies', status: 'upcoming', overview: 'Business Studies introduces planning, organisation, management, and business operations.', meaning: 'the study of how organisations plan, coordinate, and grow effectively', coreFocus: 'management principles, departments, planning, and business processes', importance: 'practical commercial awareness and managerial thinking', primaryTheme: 'organisational decisions and business coordination', skillGain: 'case interpretation and managerial judgement', application: 'analysing how firms plan work, lead teams, and make business choices', outcome: 'understanding how management ideas shape real organisational performance', resource: 'case summaries, chapter notes, and practical examples', studyTip: 'turning each concept into a short case-based answer for exam recall', futurePath: 'management degrees, commerce careers, and entrepreneurship', tags: ['Management', 'Planning', 'Organisation'] })
            ]
        }
    );

    courses.push(
        {
            id: 'bca',
            title: 'BCA',
            subtitle: 'Computer application career path',
            description: 'The BCA track in E-LEARN FRONT supports software-oriented learners with a mix of programming, systems thinking, and modern application design.',
            resources: [
                { type: 'Videos', title: 'Code walkthrough reels', description: 'Short clips explain syntax, logic, and debugging patterns chapter by chapter.' },
                { type: 'Notes', title: 'Developer notes', description: 'Revision notes summarise commands, concepts, and best practices in clean sheets.' },
                { type: 'PDFs', title: 'Lab handouts', description: 'Reference PDFs, schema maps, and code drills are being prepared for release.' }
            ],
            subjects: [
                subject({ id: 'programming-fundamentals', title: 'Programming Fundamentals', status: 'available', overview: 'Programming Fundamentals teaches how to think in steps and convert logic into code.', meaning: 'the coding foundation learners need before solving larger software problems', coreFocus: 'variables, conditions, loops, functions, and basic program flow', importance: 'coding confidence and accurate logical structuring', primaryTheme: 'step-based problem solving through computer instructions', skillGain: 'algorithmic thinking and debugging awareness', application: 'writing simple programs, tracing errors, and building clean logic', outcome: 'turning a plain-language problem into working code structure', resource: 'syntax notes, practice programs, and output-tracing videos', studyTip: 'dry-running every program before compiling and correcting each mistake calmly', futurePath: 'software development, web work, and deeper technical subjects', tags: ['Variables', 'Loops', 'Functions'] }),
                subject({ id: 'data-structures', title: 'Data Structures', status: 'available', overview: 'Data Structures explains how data is stored, organised, and processed efficiently.', meaning: 'the study of efficient ways to organise and access data in programs', coreFocus: 'arrays, linked lists, stacks, queues, trees, and structured operations', importance: 'efficiency awareness and better software problem solving', primaryTheme: 'data organisation and performance-aware design', skillGain: 'structured thinking and efficiency comparison', application: 'choosing the right structure for search, storage, and processing tasks', outcome: 'matching a problem with the structure that solves it more effectively', resource: 'diagram notes, operation tables, and visual coding examples', studyTip: 'drawing each structure first and then tracing every insertion or deletion', futurePath: 'interview preparation, system design, and strong coding fundamentals', tags: ['Arrays', 'Stacks', 'Trees'] }),
                subject({ id: 'web-technologies', title: 'Web Technologies', status: 'available', overview: 'Web Technologies introduces how websites are structured, styled, and made interactive.', meaning: 'the practical study of building browser-based interfaces and online experiences', coreFocus: 'HTML structure, CSS styling, JavaScript behaviour, and browser flow', importance: 'digital product building and front-end development confidence', primaryTheme: 'user interfaces, styling systems, and interactive behaviour on the web', skillGain: 'interface structuring and client-side problem solving', application: 'creating pages, styling layouts, and adding browser interactions', outcome: 'building responsive web pages that communicate and function clearly', resource: 'code snippets, layout notes, and mini build demos', studyTip: 'building small sections often and testing every change in the browser', futurePath: 'front-end roles, full-stack learning, and product prototyping', tags: ['HTML', 'CSS', 'JavaScript'] }),
                subject({ id: 'database-systems', title: 'Database Systems', status: 'upcoming', overview: 'Database Systems teaches how data is structured, stored, and queried reliably.', meaning: 'the study of organised digital storage and meaningful data retrieval', coreFocus: 'tables, relations, queries, normalisation, and data integrity', importance: 'data discipline and system-level application thinking', primaryTheme: 'organised storage, retrieval, and consistency of data', skillGain: 'query reasoning and relational design thinking', application: 'creating schemas, retrieving records, and managing application data', outcome: 'designing organised data structures that support accurate retrieval', resource: 'query sheets, schema diagrams, and scenario-based examples', studyTip: 'drawing table relations before writing any query or constraint', futurePath: 'back-end systems, analytics, and software engineering roles', tags: ['SQL', 'Tables', 'Relations'] }),
                subject({ id: 'computer-networks', title: 'Computer Networks', status: 'upcoming', overview: 'Computer Networks explains how devices communicate and share information securely.', meaning: 'the study of digital communication between connected systems', coreFocus: 'network models, protocols, addressing, transmission, and connectivity', importance: 'system awareness and understanding of how digital services stay connected', primaryTheme: 'communication rules and connected computer systems', skillGain: 'technical interpretation of layered communication processes', application: 'understanding internet traffic, addressing, and network troubleshooting', outcome: 'explaining how information moves from one system to another', resource: 'layer charts, protocol notes, and communication diagrams', studyTip: 'mapping each concept to the OSI or TCP-IP layer before memorising', futurePath: 'network administration, cloud roles, and infrastructure work', tags: ['Protocols', 'Layers', 'Connectivity'] }),
                subject({ id: 'software-engineering', title: 'Software Engineering', status: 'upcoming', overview: 'Software Engineering covers planning, designing, testing, and maintaining software projects.', meaning: 'the disciplined process of building software in organised project stages', coreFocus: 'requirements, design, testing, quality, and project workflows', importance: 'team readiness and reliable product thinking', primaryTheme: 'structured software delivery from idea to release', skillGain: 'planning judgement and process awareness', application: 'documenting requirements, designing systems, and managing software quality', outcome: 'understanding how strong software is designed and delivered predictably', resource: 'lifecycle notes, case studies, and workflow diagrams', studyTip: 'linking each development phase to one practical team responsibility', futurePath: 'project work, product engineering, and quality assurance careers', tags: ['Testing', 'Requirements', 'Lifecycle'] })
            ]
        },
        {
            id: 'bba',
            title: 'BBA',
            subtitle: 'Business administration growth track',
            description: 'The BBA track supports business learners with management thinking, accounting confidence, marketing awareness, and analytical decision-making.',
            resources: [
                { type: 'Videos', title: 'Business concept capsules', description: 'Short visual lessons simplify management and commercial decision themes.' },
                { type: 'Notes', title: 'Executive revision notes', description: 'Concise business notes group theories, models, and use cases in one place.' },
                { type: 'PDFs', title: 'Case packs', description: 'Downloadable case briefs and practice problem sheets are listed as upcoming assets.' }
            ],
            subjects: [
                subject({ id: 'principles-of-management', title: 'Principles of Management', status: 'available', overview: 'Principles of Management introduces planning, leadership, coordination, and control in organisations.', meaning: 'the foundational study of how managers guide people and resources toward goals', coreFocus: 'planning, organising, leading, controlling, and managerial responsibility', importance: 'managerial judgement and organised thinking in business settings', primaryTheme: 'how organisations are directed and aligned toward performance', skillGain: 'decision framing and coordination awareness', application: 'structuring teams, assigning work, and tracking business progress', outcome: 'explaining how core management functions improve organisational performance', resource: 'theory notes, mini cases, and management recap videos', studyTip: 'attaching each principle to one workplace example for memory retention', futurePath: 'managerial roles, entrepreneurship, and leadership-based careers', tags: ['Planning', 'Leadership', 'Control'] }),
                subject({ id: 'financial-accounting', title: 'Financial Accounting', status: 'available', overview: 'Financial Accounting explains financial records, statements, and reporting logic for business use.', meaning: 'the formal method businesses use to record and report financial performance', coreFocus: 'entries, books, statements, adjustments, and financial reporting', importance: 'financial literacy and confidence in reading business numbers', primaryTheme: 'measurement and reporting of financial activity', skillGain: 'precision in numerical reporting and record interpretation', application: 'reading balance sheets, preparing entries, and interpreting results', outcome: 'understanding how a business translates transactions into reports', resource: 'statement formats, solved examples, and transaction drills', studyTip: 'repeating formats and identifying the correct treatment before calculation', futurePath: 'finance roles, audit support, and advanced commerce studies', tags: ['Entries', 'Statements', 'Reporting'] }),
                subject({ id: 'marketing-essentials', title: 'Marketing Essentials', status: 'available', overview: 'Marketing Essentials teaches how products are positioned, promoted, and delivered to customers.', meaning: 'the business function focused on understanding and serving customer needs', coreFocus: 'segmentation, targeting, branding, promotion, and market strategy', importance: 'customer insight and practical commercial thinking', primaryTheme: 'customer value, positioning, and market communication', skillGain: 'market reading and persuasive strategy thinking', application: 'designing campaigns, reading customer behaviour, and shaping product value', outcome: 'explaining how businesses attract, convert, and retain customers', resource: 'marketing frameworks, campaign examples, and concept notes', studyTip: 'connecting each model to a real brand and its market action', futurePath: 'marketing roles, sales leadership, and brand management', tags: ['Branding', 'Promotion', 'Customers'] }),
                subject({ id: 'human-resource-management', title: 'Human Resource Management', status: 'upcoming', overview: 'Human Resource Management focuses on hiring, development, and people performance in firms.', meaning: 'the management function that aligns people, performance, and workplace growth', coreFocus: 'recruitment, training, appraisal, engagement, and employee policies', importance: 'people-centred leadership and organisational stability', primaryTheme: 'building capable teams and supportive workplaces', skillGain: 'people judgement and policy interpretation', application: 'designing roles, evaluating performance, and improving employee experience', outcome: 'understanding how firms attract and retain effective teams', resource: 'HR process notes, role cases, and workplace examples', studyTip: 'linking each HR function to one practical business challenge', futurePath: 'HR careers, people operations, and organisational development', tags: ['Hiring', 'Training', 'Performance'] }),
                subject({ id: 'business-analytics', title: 'Business Analytics', status: 'upcoming', overview: 'Business Analytics uses data and interpretation to guide business decisions.', meaning: 'the practice of converting business data into insight and action', coreFocus: 'data reading, dashboards, trends, metrics, and decision support', importance: 'evidence-based management and clearer commercial judgement', primaryTheme: 'using numbers and patterns to improve business choices', skillGain: 'analytical interpretation and metric awareness', application: 'reading reports, comparing performance, and spotting business trends', outcome: 'translating raw numbers into business recommendations', resource: 'dashboard samples, KPI notes, and interpretation drills', studyTip: 'starting with one metric, one trend, and one action point in every case', futurePath: 'analytics roles, consulting, and data-driven business careers', tags: ['KPIs', 'Trends', 'Dashboards'] }),
                subject({ id: 'entrepreneurship-development', title: 'Entrepreneurship Development', status: 'upcoming', overview: 'Entrepreneurship Development explores ideas, business models, and venture-building skills.', meaning: 'the process of identifying opportunity and turning it into a viable business', coreFocus: 'opportunity spotting, models, risk, innovation, and venture planning', importance: 'initiative, ownership, and business creation mindset', primaryTheme: 'creating and scaling value through entrepreneurial action', skillGain: 'idea evaluation and opportunity judgement', application: 'testing business ideas, planning offerings, and understanding market fit', outcome: 'shaping a business idea into a structured startup concept', resource: 'venture notes, startup cases, and model worksheets', studyTip: 'checking every idea against problem, customer, and revenue clarity', futurePath: 'startup building, innovation teams, and business leadership', tags: ['Startups', 'Innovation', 'Business Model'] })
            ]
        }
    );

    courses.push(
        {
            id: 'mca',
            title: 'MCA',
            subtitle: 'Advanced computing and software depth',
            description: 'The MCA track is built for learners who want deeper technical maturity across programming, analytics, cloud platforms, and modern software systems.',
            resources: [
                { type: 'Videos', title: 'Advanced code explainers', description: 'Deep-dive videos break large technical concepts into practical walkthroughs.' },
                { type: 'Notes', title: 'System design notes', description: 'Structured notes cover architecture, performance, and implementation strategy.' },
                { type: 'PDFs', title: 'Reference handbooks', description: 'Architecture summaries, checklists, and technical cheat sheets are listed here.' }
            ],
            subjects: [
                subject({ id: 'advanced-programming', title: 'Advanced Programming', status: 'available', overview: 'Advanced Programming strengthens deeper coding patterns, abstraction, and scalable logic.', meaning: 'the disciplined study of writing cleaner, stronger, and more maintainable code', coreFocus: 'object-oriented logic, abstraction, modularity, and robust code structure', importance: 'software maturity and better long-form coding quality', primaryTheme: 'scalable problem solving through stronger program design', skillGain: 'abstraction thinking and code quality judgement', application: 'building modular applications, reusing components, and improving maintainability', outcome: 'writing structured solutions that remain readable as programs grow', resource: 'pattern notes, coding labs, and clean code walkthroughs', studyTip: 'refactoring code after it works so structure improves with each draft', futurePath: 'software engineering, application architecture, and technical leadership', tags: ['OOP', 'Modularity', 'Abstraction'] }),
                subject({ id: 'data-analytics', title: 'Data Analytics', status: 'available', overview: 'Data Analytics helps learners inspect data, extract insight, and communicate findings.', meaning: 'the process of studying data so better decisions can be made from evidence', coreFocus: 'data cleaning, trends, interpretation, visualisation, and insight generation', importance: 'decision quality and analytical confidence in modern organisations', primaryTheme: 'turning raw data into useful meaning and action', skillGain: 'interpretation, pattern spotting, and evidence-led reasoning', application: 'cleaning datasets, reading trends, and presenting business or technical insights', outcome: 'explaining what data suggests and why it matters to a decision', resource: 'dataset exercises, dashboard notes, and analysis demos', studyTip: 'asking what changed, why it changed, and what action follows from the result', futurePath: 'analytics roles, data science pathways, and product decision work', tags: ['Insights', 'Visualisation', 'Trends'] }),
                subject({ id: 'cloud-computing', title: 'Cloud Computing', status: 'available', overview: 'Cloud Computing introduces scalable infrastructure, services, and deployment thinking.', meaning: 'the modern delivery model where computing resources are accessed as flexible services', coreFocus: 'virtualisation, service models, scalability, deployment, and cloud architecture', importance: 'infrastructure awareness and readiness for modern software delivery', primaryTheme: 'scalable resource delivery through service-based computing', skillGain: 'architecture thinking and deployment awareness', application: 'hosting applications, managing scalable services, and understanding cloud environments', outcome: 'explaining how software can scale and operate through cloud platforms', resource: 'architecture diagrams, service model notes, and cloud scenario videos', studyTip: 'comparing IaaS, PaaS, and SaaS with one practical use case each', futurePath: 'DevOps, cloud engineering, and infrastructure careers', tags: ['Scalability', 'Services', 'Architecture'] }),
                subject({ id: 'ai-systems', title: 'Artificial Intelligence Systems', status: 'upcoming', overview: 'Artificial Intelligence Systems introduces machine reasoning, models, and intelligent workflows.', meaning: 'the study of building systems that can learn patterns and make informed decisions', coreFocus: 'machine learning ideas, intelligent agents, data-driven models, and automation', importance: 'future readiness and stronger understanding of intelligent technologies', primaryTheme: 'learning systems that turn data into machine decisions', skillGain: 'model thinking and structured experimentation', application: 'classifying data, predicting outcomes, and automating repeated decisions', outcome: 'understanding how intelligent systems are trained and evaluated', resource: 'model notes, workflow charts, and AI concept explainers', studyTip: 'starting with the problem, the data, and the expected output before any model choice', futurePath: 'AI engineering, machine learning, and intelligent product design', tags: ['ML', 'Models', 'Automation'] }),
                subject({ id: 'information-security', title: 'Information Security', status: 'upcoming', overview: 'Information Security teaches how systems, data, and users are protected from threats.', meaning: 'the discipline of preserving confidentiality, integrity, and availability of information', coreFocus: 'threats, controls, encryption, access, and secure system practices', importance: 'risk awareness and trust in digital systems', primaryTheme: 'protecting information assets and reducing system risk', skillGain: 'security judgement and threat interpretation', application: 'designing safer systems, protecting data, and understanding attack prevention', outcome: 'explaining the controls that reduce digital security exposure', resource: 'security checklists, threat notes, and defence examples', studyTip: 'framing every concept around what is at risk and which control reduces it', futurePath: 'cybersecurity roles, governance, and secure architecture work', tags: ['Threats', 'Encryption', 'Access'] }),
                subject({ id: 'mobile-app-development', title: 'Mobile Application Development', status: 'upcoming', overview: 'Mobile Application Development covers interface flow, app logic, and device-focused design.', meaning: 'the process of designing and building applications for mobile devices and users', coreFocus: 'mobile UI flow, app architecture, device interaction, and deployment basics', importance: 'product-building confidence for mobile-first digital experiences', primaryTheme: 'portable applications built for usability and performance', skillGain: 'user flow planning and platform-aware implementation', application: 'building screens, managing app states, and thinking about mobile behaviour', outcome: 'creating app experiences that feel usable, responsive, and purposeful', resource: 'screen flow notes, project examples, and development checklists', studyTip: 'starting with user screens and navigation before writing business logic', futurePath: 'app engineering, product teams, and startup development', tags: ['Apps', 'UI Flow', 'Deployment'] })
            ]
        },
        {
            id: 'mba',
            title: 'MBA',
            subtitle: 'Executive strategy and leadership track',
            description: 'The MBA track is designed for advanced business learners who need strategic thinking, operational control, financial judgement, and leadership capability.',
            resources: [
                { type: 'Videos', title: 'Boardroom breakdowns', description: 'Case-led video explainers simplify decision models and leadership themes.' },
                { type: 'Notes', title: 'Executive briefing notes', description: 'Compact management notes organise frameworks, formulas, and action logic.' },
                { type: 'PDFs', title: 'Strategy templates', description: 'Download packs for case analysis, planning, and review are marked as upcoming.' }
            ],
            subjects: [
                subject({ id: 'strategic-management', title: 'Strategic Management', status: 'available', overview: 'Strategic Management teaches how organisations choose direction, priorities, and long-term advantage.', meaning: 'the discipline of setting direction and aligning action for lasting organisational success', coreFocus: 'strategy formulation, analysis, execution, and competitive positioning', importance: 'big-picture thinking and long-term managerial judgement', primaryTheme: 'direction setting and advantage creation in complex environments', skillGain: 'strategic interpretation and decision framing', application: 'analysing competition, setting priorities, and choosing growth paths', outcome: 'explaining how organisations build and defend strategic advantage', resource: 'strategy maps, case breakdowns, and framework notes', studyTip: 'reading each case through environment, choice, and execution lenses', futurePath: 'leadership roles, consulting, and business transformation work', tags: ['Strategy', 'Competition', 'Execution'] }),
                subject({ id: 'corporate-finance', title: 'Corporate Finance', status: 'available', overview: 'Corporate Finance focuses on funding, investment choices, and value creation in firms.', meaning: 'the study of how organisations raise, invest, and manage money effectively', coreFocus: 'capital structure, valuation, budgeting, returns, and financial decisions', importance: 'financial judgement and stronger confidence in value-based decisions', primaryTheme: 'using finance to support growth, returns, and control', skillGain: 'financial analysis and investment reasoning', application: 'reading investments, comparing funding choices, and judging financial impact', outcome: 'understanding how firms make money decisions that affect value and risk', resource: 'formula notes, finance cases, and worked numerical problems', studyTip: 'linking every formula to a business decision before memorising it', futurePath: 'corporate finance roles, investment work, and strategic leadership', tags: ['Valuation', 'Capital', 'Investment'] }),
                subject({ id: 'operations-management', title: 'Operations Management', status: 'available', overview: 'Operations Management explains how processes, capacity, and delivery are controlled efficiently.', meaning: 'the management of systems and processes that create and deliver value', coreFocus: 'process design, quality, inventory, capacity, and operational efficiency', importance: 'execution discipline and efficiency in organisational performance', primaryTheme: 'designing smooth operations that serve quality and speed', skillGain: 'process analysis and systems improvement thinking', application: 'managing workflows, reducing delays, and improving service or production output', outcome: 'explaining how efficient operations strengthen business performance', resource: 'process charts, operations cases, and efficiency notes', studyTip: 'mapping each process visually before identifying waste or bottlenecks', futurePath: 'operations leadership, supply chain roles, and consulting assignments', tags: ['Quality', 'Capacity', 'Processes'] }),
                subject({ id: 'business-intelligence', title: 'Business Intelligence', status: 'upcoming', overview: 'Business Intelligence focuses on using reporting systems and dashboards for executive decisions.', meaning: 'the structured use of reporting tools to turn business data into managerial insight', coreFocus: 'dashboards, KPIs, reports, decision views, and insight communication', importance: 'data-backed decision speed and stronger executive visibility', primaryTheme: 'decision support through organised business reporting', skillGain: 'data storytelling and executive interpretation', application: 'reading dashboards, spotting business movement, and aligning management action', outcome: 'communicating the story behind performance numbers clearly', resource: 'report examples, metric notes, and BI concept sheets', studyTip: 'focusing on what changed, why it changed, and what action should follow', futurePath: 'business intelligence, consulting, and strategy analytics roles', tags: ['Dashboards', 'KPIs', 'Insight'] }),
                subject({ id: 'leadership-change', title: 'Leadership and Change', status: 'upcoming', overview: 'Leadership and Change explores influence, culture, communication, and organisational transitions.', meaning: 'the study of guiding people effectively through direction, motivation, and change', coreFocus: 'leadership styles, change models, culture, and communication', importance: 'people leadership and successful transition management', primaryTheme: 'influencing people while moving organisations through change', skillGain: 'leadership judgement and communication sensitivity', application: 'leading teams, improving culture, and managing organisational shifts', outcome: 'understanding how leaders create alignment during uncertainty and change', resource: 'leadership cases, model notes, and reflection prompts', studyTip: 'looking at each theory through people impact, communication, and execution', futurePath: 'senior leadership, people strategy, and transformation roles', tags: ['Leadership', 'Culture', 'Change'] }),
                subject({ id: 'digital-marketing-strategy', title: 'Digital Marketing Strategy', status: 'upcoming', overview: 'Digital Marketing Strategy covers online channels, campaigns, and measurable customer growth.', meaning: 'the strategic use of digital channels to attract, convert, and retain audiences', coreFocus: 'content, campaigns, performance metrics, funnels, and digital positioning', importance: 'modern growth thinking and measurable marketing control', primaryTheme: 'online customer acquisition through strategy and performance tracking', skillGain: 'campaign analysis and digital channel judgement', application: 'planning campaigns, reading metrics, and improving online engagement', outcome: 'understanding how digital actions drive measurable business growth', resource: 'campaign cases, funnel notes, and metric snapshots', studyTip: 'reviewing every campaign by objective, audience, message, and result', futurePath: 'growth marketing, brand strategy, and digital business leadership', tags: ['Campaigns', 'Funnels', 'Growth'] })
            ]
        }
    );

    const difficultyGuides = [
        {
            label: 'Easy',
            description: 'Easy questions check direct meaning, main focus, and importance from the subject basics.'
        },
        {
            label: 'Moderate',
            description: 'Moderate questions check application, skill growth, and revision judgement using the same concepts more actively.'
        },
        {
            label: 'Hard',
            description: 'Hard questions check integrated understanding, outcomes, and long-term use by combining ideas from the subject.'
        }
    ];

    const questionTemplates = [
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Which statement most accurately defines ' + subject.title + ' for a student in ' + course.title + '?';
            },
            getCorrect: function (subject) {
                return 'It is ' + subject.meaning + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'meaning', index).map(function (value) {
                    return 'It is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is ' + subject.meaning + '. That is the direct definition being tested here.';
            }
        },
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Which sentence best identifies the main focus of ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'Its main focus is ' + subject.coreFocus + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'coreFocus', index).map(function (value) {
                    return 'Its main focus is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' mainly focuses on ' + subject.coreFocus + '. That is why this option is correct.';
            }
        },
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Why is ' + subject.title + ' considered important in the ' + course.title + ' learning path?';
            },
            getCorrect: function (subject) {
                return 'It is important because it strengthens ' + subject.importance + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'importance', index).map(function (value) {
                    return 'It is important because it strengthens ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' matters because it strengthens ' + subject.importance + '. That matches the subject purpose best.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'When a learner begins structured preparation in ' + subject.title + ', which idea should stay at the centre of study?';
            },
            getCorrect: function (subject) {
                return 'The central idea to keep in focus is ' + subject.primaryTheme + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'primaryTheme', index).map(function (value) {
                    return 'The central idea to keep in focus is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return 'The central study idea in ' + subject.title + ' is ' + subject.primaryTheme + '. The other options belong to different subjects.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'A student who practises ' + subject.title + ' carefully over time is most likely strengthening which ability?';
            },
            getCorrect: function (subject) {
                return 'The student is most likely strengthening ' + subject.skillGain + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'skillGain', index).map(function (value) {
                    return 'The student is most likely strengthening ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' most directly develops ' + subject.skillGain + '. That is the skill the subject trains most clearly.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'Which academic or practical task is most closely associated with ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'A closely associated task is ' + subject.application + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'application', index).map(function (value) {
                    return 'A closely associated task is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is applied through ' + subject.application + '. That makes this the most relevant practical answer.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'Which revision plan is most suitable for doing well in ' + subject.title + ' quizzes?';
            },
            getCorrect: function (subject) {
                return 'The most suitable revision plan is ' + subject.studyTip + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'studyTip', index).map(function (value) {
                    return 'The most suitable revision plan is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return 'The strongest preparation method for ' + subject.title + ' is ' + subject.studyTip + '. That approach matches the subject style best.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'Which result would best show that a student has genuinely understood ' + subject.title + ' instead of only memorising a few points?';
            },
            getCorrect: function (subject) {
                return 'A strong sign of real understanding is ' + subject.outcome + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'outcome', index).map(function (value) {
                    return 'A strong sign of real understanding is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return 'Real mastery in ' + subject.title + ' is shown by ' + subject.outcome + '. That reflects deeper understanding, not simple recall.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'If a learner wants to use ' + subject.title + ' for long-term academic or career growth, which direction fits best?';
            },
            getCorrect: function (subject) {
                return 'The best long-term direction is ' + subject.futurePath + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'futurePath', index).map(function (value) {
                    return 'The best long-term direction is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' directly supports ' + subject.futurePath + '. That is the strongest long-range fit for this subject.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'Which statement best combines the main theme and the real use of ' + subject.title + ' in one accurate answer?';
            },
            getCorrect: function (subject) {
                return 'It is centred on ' + subject.primaryTheme + ' and is applied through ' + subject.application + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It is centred on ' + item.primaryTheme + ' and is applied through ' + item.application + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' combines ' + subject.primaryTheme + ' with ' + subject.application + '. That makes this the most complete answer.';
            }
        },
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Which introductory summary best matches ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return subject.overview;
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'overview', index);
            },
            explanation: function (subject) {
                return subject.overview + ' That is the best direct summary of ' + subject.title + '.';
            }
        },
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Which support line is most closely associated with studying ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'A suitable support line is ' + subject.resource + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingValues(course, subjectId, 'resource', index).map(function (value) {
                    return 'A suitable support line is ' + value + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is supported by ' + subject.resource + '. That is the correct study support line.';
            }
        },
        {
            difficulty: 'Easy',
            prompt: function (course, subject) {
                return 'Which sentence correctly combines the meaning and importance of ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'It is ' + subject.meaning + ', and it is important because it strengthens ' + subject.importance + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It is ' + item.meaning + ', and it is important because it strengthens ' + item.importance + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is defined by ' + subject.meaning + ', and its importance comes from ' + subject.importance + '.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'Which option best combines the skill developed and the practical use of ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'It develops ' + subject.skillGain + ' and is applied through ' + subject.application + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It develops ' + item.skillGain + ' and is applied through ' + item.application + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' builds ' + subject.skillGain + ' and is practically used through ' + subject.application + '.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'Which preparation plan most closely matches the recommended study style for ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return 'A suitable preparation plan is ' + subject.studyTip + ', using ' + subject.resource + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'A suitable preparation plan is ' + item.studyTip + ', using ' + item.resource + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is best prepared through ' + subject.studyTip + ', supported by ' + subject.resource + '.';
            }
        },
        {
            difficulty: 'Moderate',
            prompt: function (course, subject) {
                return 'Which sentence best links the summary and the central theme of ' + subject.title + '?';
            },
            getCorrect: function (subject) {
                return subject.overview + ' Its central theme is ' + subject.primaryTheme + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return item.overview + ' Its central theme is ' + item.primaryTheme + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is introduced through its overview and is centred on ' + subject.primaryTheme + '.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'Which option best connects the meaning of ' + subject.title + ' with its long-term academic or career direction?';
            },
            getCorrect: function (subject) {
                return 'It is ' + subject.meaning + ', and its strongest long-term direction is ' + subject.futurePath + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It is ' + item.meaning + ', and its strongest long-term direction is ' + item.futurePath + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' is defined by ' + subject.meaning + ' and directly supports ' + subject.futurePath + '.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'Which statement most accurately combines the importance of ' + subject.title + ' with the result of truly understanding it?';
            },
            getCorrect: function (subject) {
                return 'It is important because it strengthens ' + subject.importance + ', and real understanding is shown by ' + subject.outcome + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It is important because it strengthens ' + item.importance + ', and real understanding is shown by ' + item.outcome + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' matters because of ' + subject.importance + ', and mastery is reflected through ' + subject.outcome + '.';
            }
        },
        {
            difficulty: 'Hard',
            prompt: function (course, subject) {
                return 'Which option gives the most complete academic picture of ' + subject.title + ' by combining preparation, use, and future direction?';
            },
            getCorrect: function (subject) {
                return 'It is prepared through ' + subject.studyTip + ', used through ' + subject.application + ', and leads toward ' + subject.futurePath + '.';
            },
            getDistractors: function (course, subjectId, index) {
                return getSiblingSubjects(course, subjectId, index).map(function (item) {
                    return 'It is prepared through ' + item.studyTip + ', used through ' + item.application + ', and leads toward ' + item.futurePath + '.';
                });
            },
            explanation: function (subject) {
                return subject.title + ' comes together through its study approach, practical use, and long-term direction.';
            }
        }
    ];

    function getCourseById(courseId) {
        return courses.find(function (course) {
            return course.id === courseId;
        }) || null;
    }

    function getSubjectById(courseId, subjectId) {
        const course = getCourseById(courseId);
        if (!course) {
            return null;
        }

        return course.subjects.find(function (item) {
            return item.id === subjectId;
        }) || null;
    }

    function arrangeOptions(correctText, distractors, correctIndex) {
        const options = [];
        let distractorIndex = 0;

        for (let index = 0; index < 4; index += 1) {
            if (index === correctIndex) {
                options.push(correctText);
            } else {
                options.push(distractors[distractorIndex]);
                distractorIndex += 1;
            }
        }

        return options;
    }

    function getSiblingValues(course, subjectId, field, offset) {
        const siblings = course.subjects.filter(function (item) {
            return item.id !== subjectId;
        });

        const values = [];
        for (let index = 0; index < 3; index += 1) {
            const sibling = siblings[(offset + index) % siblings.length];
            values.push(sibling[field]);
        }
        return values;
    }

    function getSiblingSubjects(course, subjectId, offset) {
        const siblings = course.subjects.filter(function (item) {
            return item.id !== subjectId;
        });

        const values = [];
        for (let index = 0; index < 3; index += 1) {
            values.push(siblings[(offset + index) % siblings.length]);
        }
        return values;
    }

    function buildQuestionSet(courseId, subjectId) {
        const course = getCourseById(courseId);
        const subject = getSubjectById(courseId, subjectId);

        if (!course || !subject) {
            return [];
        }

        return questionTemplates.map(function (template, index) {
            const correctIndex = index % 4;
            const correctText = template.getCorrect(subject);
            const distractors = template.getDistractors(course, subjectId, index);

            return {
                id: subject.id + '-q-' + (index + 1),
                prompt: template.prompt(course, subject),
                options: arrangeOptions(correctText, distractors, correctIndex),
                correctIndex: correctIndex,
                explanation: template.explanation(subject),
                difficulty: template.difficulty
            };
        });
    }

    window.ELEARN_DATA = {
        courses: courses,
        performanceBands: performanceBands,
        scheduleDays: scheduleDays,
        timeSlots: timeSlots,
        difficultyGuides: difficultyGuides,
        questionTemplates: questionTemplates,
        getCourseById: getCourseById,
        getSubjectById: getSubjectById,
        buildQuestionSet: buildQuestionSet
    };
})();
