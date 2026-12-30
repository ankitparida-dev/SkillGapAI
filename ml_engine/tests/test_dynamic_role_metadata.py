import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from ml_engine.predictor import extract_role_title, infer_experience_level
from ml_engine.predictor import load_artifacts, predict_analysis
from ml_engine.service import ReloadRolesRequest, reload_roles


class DynamicRoleMetadataTests(unittest.TestCase):
    def test_extracts_new_jd_title_and_experience_level(self):
        jd_text = (
            "Job Title: Quantum Risk Platform Engineer\n"
            "Requirements: 6+ years of experience with Python and distributed systems."
        )

        role_title = extract_role_title(jd_text, roles=[])

        self.assertEqual(role_title, "Quantum Risk Platform Engineer")
        self.assertEqual(infer_experience_level(jd_text, role_title), "Senior")

    def test_uses_requested_role_when_jd_has_no_recognizable_title(self):
        self.assertEqual(
            extract_role_title("We are a growing team seeking a collaborator.", "Data Analyst", []),
            "Data Analyst",
        )

    def test_protected_reload_updates_matching_without_retraining(self):
        approved_role = {
            "role_id": "JD_TEST_QUANTUM_WIDGET",
            "base_devtype": "Quantum Widget Engineer",
            "experience_level": "Senior",
            "top_required_skills": ["Python", "Rust"],
            "status": "approved",
        }
        pending_role = {
            **approved_role,
            "role_id": "JD_TEST_PENDING",
            "base_devtype": "Pending Engineer",
            "status": "pending",
        }
        artifacts = load_artifacts()
        request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(
            ml_artifacts=artifacts,
            base_catalog=artifacts["catalog"],
        )))
        with patch.dict("os.environ", {"ML_SERVICE_API_KEY": "fixture-key"}):
            response = asyncio.run(reload_roles(
                ReloadRolesRequest(roles=[approved_role, pending_role]),
                request,
                "fixture-key",
            ))

        self.assertEqual(response["dynamic_roles"], 1)
        updated_artifacts = request.app.state.ml_artifacts
        self.assertIs(
            updated_artifacts["role_family_pipeline"],
            artifacts["role_family_pipeline"],
        )
        analysis = predict_analysis(
            updated_artifacts,
            ["Python"],
            "Quantum Widget Engineer",
        )
        self.assertEqual(analysis["top_matches"][0]["role"], "Quantum Widget Engineer")


if __name__ == "__main__":
    unittest.main()
