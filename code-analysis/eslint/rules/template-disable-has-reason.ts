import type { AST, Rule } from 'eslint';
import type { Program } from 'estree';

const DISABLE = /^\s*eslint-disable(?:-next-line|-line)?(?:\s|$)/;
const REASON = /\s--\s*\S/;

// vue-eslint-parser hangs the template on the program, with its HTML comments, which ESLint itself never reads
interface VueProgram extends Program {
  templateBody?: { comments: Array<{ type: string; value: string; loc: AST.SourceLocation }> } | null;
}

export const templateDisableHasReason: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Requires a reason on an eslint-disable comment of a template' },
    messages: {
      missingReason: 'Say why the rule is disabled, after --: <!-- eslint-disable-next-line <rule> -- <reason> -->',
    },
    schema: [],
  },
  create(context) {
    return {
      Program(node: VueProgram) {
        for (const comment of node.templateBody?.comments ?? []) {
          if (comment.type === 'HTMLComment' && DISABLE.test(comment.value) && !REASON.test(comment.value)) {
            context.report({ loc: comment.loc, messageId: 'missingReason' });
          }
        }
      },
    };
  },
};
