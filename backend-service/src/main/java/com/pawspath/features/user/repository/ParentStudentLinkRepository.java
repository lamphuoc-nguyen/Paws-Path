package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.ParentStudentLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ParentStudentLinkRepository extends JpaRepository<ParentStudentLink, Long> {

    // Dùng trong linkParent() — check Student đã có Parent ACTIVE chưa
    boolean existsByStudentIdAndStatus(UUID studentId, String status);

    // Dùng trong linkParent() — check Parent đang theo dõi mấy Student
    long countByParentIdAndStatus(UUID parentId, String status);

    // Dùng trong linkParent() — tìm link theo studentId + verificationCode
    Optional<ParentStudentLink> findByStudentIdAndVerificationCode(UUID studentId, String verificationCode);

    // Dùng trong resetStudentPassword() — check Parent có quyền reset không
    boolean existsByParentIdAndStudentIdAndStatus(UUID parentId, UUID studentId, String status);

    // Dùng trong confirmLink() — check Student chưa có Parent ACTIVE
    // (đã có bằng existsByStudentIdAndStatus)

    // Lấy danh sách Student mà Parent đang theo dõi
    java.util.List<ParentStudentLink> findByParentIdAndStatus(UUID parentId, String status);

    // Lấy link PENDING của Student (để hiển thị notification)
    java.util.List<ParentStudentLink> findByStudentIdAndStatus(UUID studentId, String status);
}