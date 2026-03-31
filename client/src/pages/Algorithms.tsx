import { BarChart2, GitBranch, Grid, Sigma, Repeat, FlaskConical } from "lucide-react";
import { motion } from "framer-motion";

const algorithms = [
  {
    icon: Sigma,
    tag: "Retrieval",
    title: "TF-IDF (Term Frequency–Inverse Document Frequency)",
    description:
      "TF-IDF weighs how important a word is to a document relative to a corpus. In Agri Response, query terms are scored using TF-IDF so that common filler words (e.g. 'the', 'is') carry less weight while domain-specific terms like 'blight' or 'aphid' are ranked higher.",
    formula: "TF-IDF(t, d) = TF(t, d) × log(N / DF(t))",
    steps: ["Tokenise query", "Compute term frequency per document", "Scale by inverse document frequency", "Rank documents by aggregated score"],
    complexity: "O(n × m)",
  },
  {
    icon: BarChart2,
    tag: "Similarity",
    title: "Cosine Similarity",
    description:
      "Cosine similarity measures the angle between two vector representations of text. After converting queries and advisory documents into TF-IDF vectors, Agri Response computes the cosine of the angle between them to find the most relevant response.",
    formula: "cos(θ) = (A · B) / (‖A‖ × ‖B‖)",
    steps: ["Vectorise query and documents", "Compute dot product", "Divide by product of magnitudes", "Select document with highest score"],
    complexity: "O(d) per pair",
  },
  {
    icon: GitBranch,
    tag: "Classification",
    title: "Decision Tree Classifier",
    description:
      "A decision tree recursively partitions the feature space based on crop attributes (season, soil type, observed symptoms) to recommend the most suitable advisory. Each leaf node corresponds to a specific pest-management or cultivation action.",
    formula: "Gini(t) = 1 − Σ pᵢ²",
    steps: ["Extract feature vector from query", "Traverse tree from root", "Evaluate split condition at each node", "Return leaf-node advisory"],
    complexity: "O(depth × features)",
  },
  {
    icon: Grid,
    tag: "Retrieval",
    title: "BM25 (Best Match 25)",
    description:
      "BM25 is a probabilistic ranking function that improves on raw TF-IDF by normalising for document length and applying a saturation function to term frequency. It is used internally to rank agricultural advisory entries against the submitted query.",
    formula: "score(D,Q) = Σ IDF(qᵢ) · [f(qᵢ,D)·(k₁+1)] / [f(qᵢ,D)+k₁·(1−b+b·|D|/avgdl)]",
    steps: ["Parse query into terms", "Look up each term in inverted index", "Apply BM25 weighting", "Sort by cumulative score"],
    complexity: "O(|Q| × n)",
  },
  {
    icon: Repeat,
    tag: "Classification",
    title: "Naïve Bayes Classifier",
    description:
      "Naïve Bayes applies Bayes' theorem with the strong independence assumption between features. For crop-disease classification, it estimates the posterior probability that a query belongs to a disease category (e.g. fungal, bacterial, pest) given the observed keywords.",
    formula: "P(C|X) ∝ P(C) · Π P(xᵢ|C)",
    steps: ["Compute prior P(C) from training set", "Estimate likelihoods P(xᵢ|C)", "Multiply evidence terms", "Assign class with maximum posterior"],
    complexity: "O(n × c × d)",
  },
  {
    icon: FlaskConical,
    tag: "Recommendation",
    title: "K-Nearest Neighbours (KNN)",
    description:
      "KNN identifies the k most similar historical queries to a new query by measuring distance in embedding space. The advisory responses of those neighbours are aggregated (majority vote or weighted average) to generate a recommendation, making the system adaptive to seen query patterns.",
    formula: "d(p,q) = √(Σ (pᵢ − qᵢ)²)",
    steps: ["Embed query into vector space", "Compute distances to all stored queries", "Select k closest neighbours", "Aggregate their responses"],
    complexity: "O(n × d) per query",
  },
];

const tagColor: Record<string, string> = {
  Retrieval: "bg-blue-50 text-blue-700 border-blue-200",
  Similarity: "bg-violet-50 text-violet-700 border-violet-200",
  Classification: "bg-amber-50 text-amber-700 border-amber-200",
  Recommendation: "bg-green-50 text-green-700 border-green-200",
};

export default function Algorithms() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-border/50 bg-white/60 backdrop-blur-sm">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="container-custom relative z-10 py-16 md:py-20">
          <motion.div
            className="max-w-3xl mx-auto text-center space-y-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
              <Sigma className="h-3.5 w-3.5" />
              Core Algorithms
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              Algorithms Behind Agri Response
            </h1>
            <p className="text-muted-foreground text-lg">
              A breakdown of the retrieval, similarity, and classification algorithms that power the query-to-advisory pipeline.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Algorithm Cards */}
      <section className="container-custom py-12 md:py-16">
        <div className="max-w-3xl mx-auto space-y-6">
          {algorithms.map((algo, index) => {
            const Icon = algo.icon;
            return (
              <motion.article
                key={algo.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                className="rounded-2xl border border-border/60 bg-white p-6 md:p-8 shadow-sm shadow-primary/5 hover:shadow-md hover:border-primary/20 transition-all duration-200"
              >
                <div className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="space-y-3 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${tagColor[algo.tag]}`}>
                        {algo.tag}
                      </span>
                      <h2 className="font-heading text-xl font-bold text-foreground">
                        {algo.title}
                      </h2>
                    </div>

                    <p className="text-muted-foreground leading-relaxed">
                      {algo.description}
                    </p>

                    {/* Formula */}
                    <div className="rounded-lg bg-muted/60 border border-border/40 px-4 py-2.5 font-mono text-sm text-foreground/80 overflow-x-auto">
                      {algo.formula}
                    </div>

                    {/* Steps */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Pipeline Steps</p>
                      <ol className="space-y-1">
                        {algo.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold mt-0.5">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold">Time complexity:</span> {algo.complexity}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
