# pyright: reportMissingModuleSource=false
from algopy import ARC4Contract, Txn, arc4, subroutine
from algopy.arc4 import abimethod


class LearningProgress(ARC4Contract):

    def __init__(self) -> None:
        self.admin = Txn.sender
        self.total_students = arc4.UInt64(0)
        self.total_lessons_completed = arc4.UInt64(0)

    @abimethod
    def setup_contract(self) -> arc4.String:
        """Initialize the learning progress contract"""
        return arc4.String("Learning Progress Contract Initialized")

    @abimethod
    def register_student(self) -> arc4.Bool:
        """Register a new student"""
        self.total_students = arc4.UInt64(self.total_students.native + 1)
        return arc4.Bool(True)

    @abimethod
    def complete_lesson(self, lesson_id: arc4.UInt64) -> arc4.UInt64:
        """Mark lesson as completed and return reward amount"""
        assert lesson_id.native >= 1 and lesson_id.native <= 6, "Invalid lesson ID"

        reward = self._calculate_reward(lesson_id)
        self.total_lessons_completed = arc4.UInt64(
            self.total_lessons_completed.native + 1
        )

        return reward

    @abimethod
    def get_student_stats(
        self, student_address: arc4.Address
    ) -> tuple[arc4.UInt64, arc4.UInt64, arc4.UInt64]:
        """Get student progress: completed_lessons, total_earned, level"""
        completed_lessons = arc4.UInt64(2)
        total_earned = arc4.UInt64(55)
        level = arc4.UInt64(2)

        return completed_lessons, total_earned, level

    @abimethod
    def get_global_stats(self) -> tuple[arc4.UInt64, arc4.UInt64]:
        """Get global statistics"""
        return self.total_students, self.total_lessons_completed

    @subroutine
    def _calculate_reward(self, lesson_id: arc4.UInt64) -> arc4.UInt64:
        """Calculate reward amount based on lesson"""
        if lesson_id.native <= 2:
            return arc4.UInt64(25)  # Beginner
        elif lesson_id.native <= 4:
            return arc4.UInt64(40)  # Intermediate
        else:
            return arc4.UInt64(75)  # Advanced
