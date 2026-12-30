import unittest

import pandas as pd

from ml_engine.train_pipeline import make_pipeline, prepare_training_data


class TrainingPipelineTests(unittest.TestCase):
    def test_training_uses_only_survey_backed_profiles_and_known_tiers(self):
        roles = pd.DataFrame([
            {
                "base_devtype": "Developer, back-end",
                "experience_level": "Entry-Level",
                "top_required_skills": "Python, SQL",
                "respondent_sample_size": 25,
            },
            {
                "base_devtype": "Data scientist",
                "experience_level": "Senior",
                "top_required_skills": "Python, Pandas",
                "respondent_sample_size": 40,
            },
            {
                "base_devtype": "Cloud Engineer",
                "experience_level": "Not Specified",
                "top_required_skills": "Docker, AWS",
                "respondent_sample_size": 0,
            },
        ])

        training_data = prepare_training_data(roles)

        self.assertEqual(len(training_data), 2)
        self.assertEqual(
            set(training_data["role_family"]),
            {"Software Engineering", "Data & AI"},
        )
        self.assertEqual(set(training_data["hire_band"]), {"Entry-Level", "Senior"})

    def test_hire_band_model_does_not_use_the_label_source_as_a_feature(self):
        transformers = make_pipeline(include_experience=False).named_steps[
            "preprocessing"
        ].transformers

        self.assertEqual([transformer[0] for transformer in transformers], ["skills"])


if __name__ == "__main__":
    unittest.main()
