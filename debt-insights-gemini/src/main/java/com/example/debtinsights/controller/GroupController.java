package com.example.debtinsights.controller;

import com.example.debtinsights.model.Group;
import com.example.debtinsights.repository.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/groups")
@CrossOrigin(origins = "http://localhost:8081")
public class GroupController {
    @Autowired
    private GroupRepository groupRepository;

    @GetMapping
    public List<Group> getAllGroups() {
        return groupRepository.findAll();
    }

    @PostMapping("/create")
    public Group createGroup(@RequestBody Group group) {
        return groupRepository.save(group);
    }
}
