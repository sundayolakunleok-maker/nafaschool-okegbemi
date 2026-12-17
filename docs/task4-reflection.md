# MIT 624 Task 4: Personal Reflection

## NafaSchool School Fee Management System



**Student:** Sunday Okegbemi

**Project:** NafaSchool

**Course:** MIT 624 AI-Powered Software Development



### 1. What the AI agent did



During the development of NafaSchool, AI-assisted tools helped me with code suggestions, debugging, test development, implementation planning and technical documentation.



OpenCode, OpenRouter and DeepSeek V3.2 supported the software development workflow. I also used ChatGPT to interpret test outputs, review documentation, organise implementation steps and prepare governance materials.



The assistance helped me investigate payment validation, database handling, request idempotency, error management and test failures. It also helped me improve the README, prepare the governance documents and organise evidence for the capstone.



### 2. What the AI agent did not do



The AI agent did not independently decide whether the software was safe for the school. It did not approve or merge pull requests on my behalf, take responsibility for financial records or guarantee that the application was production-ready.



I reviewed the proposed changes, examined command outputs and ran the available checks before accepting implementation decisions.



The AI tools also did not replace actual database testing, GitHub review evidence or the need to inspect known application limitations. I learned that a suggested solution is not proof that the solution works.



### 3. The engineering judgement that depended most on me



The most important judgement I made was keeping financial calculations and payment validation under the authority of the backend rather than trusting the mobile or browser client.



This decision matters because an incorrect fee balance or duplicate payment could cause financial disagreements between the school and a family.



I also decided to keep automated database testing separate from production. The integration tests use a disposable Neon testing branch because their setup clears test tables. Protecting real school records was more important than making testing convenient.



Another important judgement was refusing to present incomplete functionality as finished. Live mobile-money verification, secure mobile-to-backend integration and some production security controls remain outstanding.



### 4. What I learned



The project taught me that AI-assisted development requires human judgement, testing and accountability. Passing tests is important, but it does not prove that every real-world risk has been addressed.



The most useful outcome was learning to connect engineering decisions to actual evidence, document limitations and retain responsibility for the software.



I remain accountable for every final implementation and release decision in NafaSchool.



**Reflection conclusion:** AI assistance made parts of the development process easier, but the quality and safety of NafaSchool still depended on my decisions, reviews and willingness to verify the results.
