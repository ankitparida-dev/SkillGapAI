import os
import sys
import unittest

import numpy as np
import pandas as pd

ENGINE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ENGINE_DIR not in sys.path:
    sys.path.insert(0, ENGINE_DIR)

from app import extract_skills_from_text, get_known_skills, rank_role_indices
from ml_engine.predictor import custom_skill_tokenizer


class AnalysisHelpersTests(unittest.TestCase):
    def test_known_skills_are_split_from_comma_delimited_catalog_values(self):
        roles = pd.DataFrame({
            "top_required_skills": ["Python, React; SQL", "React, Docker"]
        })

        self.assertEqual(get_known_skills(roles), ["docker", "python", "react", "sql"])
        self.assertEqual(
            extract_skills_from_text(
                "Looking for Python and SQL", get_known_skills(roles)
            ),
            ["python", "sql"],
        )

    def test_empty_target_role_ranks_by_skills_without_bool_mask_error(self):
        roles = pd.DataFrame({"base_devtype": ["Developer, front-end", "iOS Developer"]})

        indices, in_dataset = rank_role_indices(roles, "", np.array([0.8, 0.1]))

        self.assertEqual(indices, [0, 1])
        self.assertFalse(in_dataset)

    def test_requested_role_alias_precedes_tied_similarity_scores(self):
        roles = pd.DataFrame({
            "base_devtype": [
                "Developer, front-end",
                "Developer, front-end",
                "Developer, back-end",
                "iOS Developer",
            ]
        })

        indices, in_dataset = rank_role_indices(
            roles, "Frontend Developer", np.array([0.2, 0.7, 0.8, 0.9])
        )

        self.assertEqual(indices[:2], [1, 0])
        self.assertTrue(in_dataset)

    def test_tokenizer_excludes_editor_and_chat_assistant_noise(self):
        self.assertEqual(
            custom_skill_tokenizer("Python; Visual Studio Code, ChatGPT, Code; React"),
            ["python", "react"],
        )


if __name__ == "__main__":
    unittest.main()
