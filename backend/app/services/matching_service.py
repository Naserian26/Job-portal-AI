# backend/app/services/matching_service.py
import math
from typing import Dict, List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

class MatchingService:
    def __init__(self):
        self.skill_weight = 0.30
        self.experience_weight = 0.20
        self.education_weight = 0.15
        self.location_weight = 0.15
        self.behavior_weight = 0.10
        self.recency_weight = 0.10
        
        # Initialize TF-IDF vectorizer for semantic matching
        self.tfidf = TfidfVectorizer(
            stop_words='english',
            max_features=1000,
            ngram_range=(1, 2)
        )
    
    def calculate_match_score(self, jobseeker_profile: Dict, job: Dict) -> Dict:
        """
        Calculate comprehensive match score with breakdown
        Returns dict with overall_score and detailed breakdown
        """
        breakdown = {}
        
        # 1. Skills matching (30% weight)
        breakdown['skills'] = self._calculate_skills_match(
            jobseeker_profile.get('skills', []),
            job.get('required_skills', []),
            job.get('preferred_skills', [])
        )
        
        # 2. Experience matching (20% weight)
        breakdown['experience'] = self._calculate_experience_match(
            jobseeker_profile.get('experience_years', 0),
            job.get('required_experience', 0),
            job.get('experience_range', {})
        )
        
        # 3. Education matching (15% weight)
        breakdown['education'] = self._calculate_education_match(
            jobseeker_profile.get('education', {}),
            job.get('required_education', {})
        )
        
        # 4. Location matching (15% weight)
        breakdown['location'] = self._calculate_location_match(
            jobseeker_profile.get('location', {}),
            job.get('location', {}),
            job.get('remote', False)
        )
        
        # 5. Behavioral signals (10% weight)
        breakdown['behavior'] = self._calculate_behavioral_match(
            jobseeker_profile.get('behavioral_signals', {}),
            job.get('id', '')
        )
        
        # 6. Recency & availability (10% weight)
        breakdown['recency'] = self._calculate_recency_match(
            jobseeker_profile.get('last_active'),
            job.get('created_at')
        )
        
        # 7. Semantic matching (bonus points)
        semantic_score = self._calculate_semantic_match(
            jobseeker_profile.get('resume_text', ''),
            job.get('description', '')
        )
        
        # Calculate weighted overall score
        overall_score = (
            breakdown['skills'] * self.skill_weight +
            breakdown['experience'] * self.experience_weight +
            breakdown['education'] * self.education_weight +
            breakdown['location'] * self.location_weight +
            breakdown['behavior'] * self.behavior_weight +
            breakdown['recency'] * self.recency_weight
        )
        
        # Add semantic bonus (up to 10 points)
        semantic_bonus = min(semantic_score * 0.1, 10)
        overall_score = min(overall_score + semantic_bonus, 100)
        
        return {
            'overall_score': round(overall_score, 1),
            'breakdown': {
                k: round(v, 1) for k, v in breakdown.items()
            },
            'semantic_bonus': round(semantic_bonus, 1),
            'explanations': self._generate_explanations(breakdown, jobseeker_profile, job)
        }
    
    def _calculate_skills_match(self, candidate_skills: List[str], 
                               required_skills: List[str], 
                               preferred_skills: List[str]) -> float:
        """Calculate skills overlap percentage"""
        if not required_skills:
            return 100.0
        
        candidate_set = set(s.lower() for s in candidate_skills)
        required_set = set(s.lower() for s in required_skills)
        preferred_set = set(s.lower() for s in preferred_skills)
        
        # Required skills match (70% of skills score)
        required_match = len(candidate_set & required_set) / len(required_set) * 70
        
        # Preferred skills match (30% of skills score)
        if preferred_set:
            preferred_match = len(candidate_set & preferred_set) / len(preferred_set) * 30
        else:
            preferred_match = 30  # Full points if no preferred skills
        
        return min(required_match + preferred_match, 100)
    
    def _calculate_experience_match(self, candidate_exp: int, 
                                   required_exp: int, 
                                   exp_range: Dict) -> float:
        """Calculate experience match score"""
        if required_exp == 0:
            return 100.0
        
        if candidate_exp >= required_exp:
            # Bonus for extra experience (up to 120%)
            excess_ratio = min(candidate_exp / required_exp, 2.0)
            return min(100 * excess_ratio, 120)
        else:
            # Penalty for insufficient experience
            ratio = candidate_exp / required_exp
            return max(ratio * 100, 0)
    
    def _calculate_education_match(self, candidate_edu: Dict, 
                                  required_edu: Dict) -> float:
        """Calculate education level match"""
        edu_levels = {
            'high_school': 1,
            'associate': 2,
            'bachelor': 3,
            'master': 4,
            'phd': 5
        }
        
        candidate_level = edu_levels.get(candidate_edu.get('level', 'high_school'), 1)
        required_level = edu_levels.get(required_edu.get('level', 'high_school'), 1)
        
        if candidate_level >= required_level:
            return 100.0
        else:
            # Partial credit for being close
            diff = required_level - candidate_level
            return max(100 - (diff * 20), 0)
    
    def _calculate_location_match(self, candidate_loc: Dict, 
                                 job_loc: Dict, 
                                 is_remote: bool) -> float:
        """Calculate location compatibility"""
        if is_remote:
            return 100.0
        
        # Simple distance calculation (would use geolocation in production)
        if candidate_loc.get('city', '').lower() == job_loc.get('city', '').lower():
            return 100.0
        elif candidate_loc.get('state', '').lower() == job_loc.get('state', '').lower():
            return 80.0
        elif candidate_loc.get('country', '').lower() == job_loc.get('country', '').lower():
            return 60.0
        else:
            return 20.0
    
    def _calculate_behavioral_match(self, behavioral_signals: Dict, 
                                   job_id: str) -> float:
        """Calculate behavioral signals match"""
        # Factors: past applications, saves, clicks, response rate
        score = 50.0  # Base score
        
        # Boost for similar job applications
        if behavioral_signals.get('similar_jobs_applied', 0) > 0:
            score += min(behavioral_signals['similar_jobs_applied'] * 5, 30)
        
        # Boost for high response rate
        response_rate = behavioral_signals.get('response_rate', 0)
        score += min(response_rate * 0.2, 20)
        
        return min(score, 100)
    
    def _calculate_recency_match(self, last_active: str, 
                                job_created: str) -> float:
        """Calculate recency and availability score"""
        from datetime import datetime, timedelta
        
        if not last_active:
            return 50.0
        
        # Calculate days since last active
        last_active_date = datetime.fromisoformat(last_active.replace('Z', '+00:00'))
        days_since_active = (datetime.now() - last_active_date).days
        
        # Calculate job freshness
        if job_created:
            job_date = datetime.fromisoformat(job_created.replace('Z', '+00:00'))
            job_age_days = (datetime.now() - job_date).days
        else:
            job_age_days = 0
        
        # Score based on recency
        if days_since_active <= 7:
            active_score = 100
        elif days_since_active <= 30:
            active_score = 80
        elif days_since_active <= 90:
            active_score = 60
        else:
            active_score = 40
        
        # Bonus for fresh jobs
        if job_age_days <= 7:
            freshness_bonus = 10
        elif job_age_days <= 30:
            freshness_bonus = 5
        else:
            freshness_bonus = 0
        
        return min(active_score + freshness_bonus, 100)
    
    def _calculate_semantic_match(self, resume_text: str, 
                                 job_description: str) -> float:
        """Calculate semantic similarity using TF-IDF"""
        if not resume_text or not job_description:
            return 0.0
        
        try:
            # Create corpus
            corpus = [resume_text, job_description]
            
            # Fit TF-IDF
            tfidf_matrix = self.tfidf.fit_transform(corpus)
            
            # Calculate cosine similarity
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            
            # Convert to percentage
            return similarity * 100
        except:
            return 0.0
    
    def _generate_explanations(self, breakdown: Dict, 
                              candidate: Dict, 
                              job: Dict) -> List[str]:
        """Generate human-readable explanations for the match score"""
        explanations = []
        
        # Skills explanation
        if breakdown['skills'] >= 80:
            explanations.append("Strong skills alignment with job requirements")
        elif breakdown['skills'] >= 60:
            explanations.append("Good skills match with some gaps")
        else:
            explanations.append("Significant skills gap for this position")
        
        # Experience explanation
        if breakdown['experience'] >= 100:
            explanations.append("Exceeds experience requirements")
        elif breakdown['experience'] >= 80:
            explanations.append("Meets experience requirements")
        else:
            explanations.append("Below required experience level")
        
        # Location explanation
        if breakdown['location'] == 100:
            if job.get('remote'):
                explanations.append("Remote position - location flexible")
            else:
                explanations.append("Perfect location match")
        elif breakdown['location'] >= 60:
            explanations.append("Reasonable location proximity")
        else:
            explanations.append("Location may be a challenge")
        
        return explanations