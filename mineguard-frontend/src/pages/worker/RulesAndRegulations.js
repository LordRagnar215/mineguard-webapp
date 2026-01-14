import React from "react";
import rulesData from "../../data/rulesData";
import DashboardLayout from "../../components/DashboardLayout";
import { ExternalLink } from "lucide-react";

const RulesAndRegulations = () => {
  return (
    <DashboardLayout role="worker">
      <div className="p-6">
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">🛡️ Rules & Regulations for Miners</h2>

        {rulesData.map((section, idx) => (
          <div key={idx} className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-1 border-gray-300">
              📘 {section.category}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {section.rules.map((rule, i) => (
                <div
                  key={i}
                  className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition duration-300 border border-gray-200"
                >
                  <h4 className="text-lg font-semibold text-blue-700 mb-1">{rule.title}</h4>
                  <p className="text-gray-600 text-sm">{rule.summary}</p>
                  {rule.link && (
                    <a
                      href={rule.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center mt-2 text-blue-500 hover:text-blue-700 text-sm"
                    >
                      View Official Site <ExternalLink className="w-4 h-4 ml-1" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default RulesAndRegulations;
