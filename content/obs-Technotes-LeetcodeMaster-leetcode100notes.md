---
{"title": "LeetCode Hot 100 刷题笔记", "date": "2026-08-04", "category": "技术笔记", "path": "/2026/08/04/obs-Technotes-LeetcodeMaster-leetcode100notes/", "summary": "从有序数组里的二分查找开始，记录每道题的思路、边界条件和实现。"}
---

#### 4th,Aug（数组）

#####  1.二分法：从有序无重复数组中找到 target，要求 logn 时间复杂度

[数组：704.二分查找](https://github.com/youngyangyang04/leetcode-master/blob/master/problems/0704.二分查找.md)

暴力不满足时间复杂度要求，二分法的关键是明确区间定义，通常有两种思路：

- A . 左闭右闭区间，定义 right 初始值为 `nums.size()-1`，每次的 right 右边界都是可以被取到的；循环条件为：`while (left <= right)`，因为当left==right，区间[left, right]依然有效，所以用 <=；选择条件只需记住：要选择能把边界包括在区间搜索范围内的方式计算新的边界，如下

  ```c++
  class Solution {
  public:
      int search(vector<int>& nums, int target) {
          int left = 0;
          int right = nums.size() - 1; // 定义target在左闭右闭的区间里，[left, right]
          while (left <= right) { // 当left==right，区间[left, right]依然有效，所以用 <=
              int middle = left + ((right - left) / 2);// 防止溢出 等同于(left + right)/2
              if (nums[middle] > target) {
                  right = middle - 1; // target 在左区间，所以[left, middle - 1]
              } else if (nums[middle] < target) {
                  left = middle + 1; // target 在右区间，所以[middle + 1, right]
              } else { // nums[middle] == target
                  return middle; // 数组中找到目标值，直接返回下标
              }
          }
          // 未找到目标值
          return -1;
      }
  };
  ```


- B.左闭右开区间（第一次做题自己自然的思路），我们知道 right 如果等于 `nums.size()`是不能取到 nums[right]的，所以我们搜索的区间是[left, right)，对于循环跳出条件，只要 left =right 那说明一定没有搜索到 target，所以用<就行，选择条件也只需记住：要选择能把边界包括在区间搜索范围内的方式计算新的边界，如下

  ```c++
  class Solution {
  public:
      int search(vector<int>& nums, int target) {
          int left = 0;
          int right = nums.size(); // 定义target在左闭右开的区间里，即：[left, right)
          while (left < right) { // 因为left == right的时候，在[left, right)是无效的空间，所以使用 <
              int middle = left + ((right - left) >> 1);
              if (nums[middle] > target) {
                  right = middle; // target 在左区间，在[left, middle)中
              } else if (nums[middle] < target) {
                  left = middle + 1; // target 在右区间，在[middle + 1, right)中
              } else { // nums[middle] == target
                  return middle; // 数组中找到目标值，直接返回下标
              }
          }
          // 未找到目标值
          return -1;
      }
  };
  ```


##### 2.双指针法：移除目标元素

[数组：27.移除元素](https://github.com/youngyangyang04/leetcode-master/blob/master/problems/0027.移除元素.md)

通过一个快指针和慢指针在一个for循环下完成两个for循环的工作。快指针：寻找新数组的元素，新数组就是不含有目标元素的数组；慢指针：指向更新新数组下标的位置。关键的一个语句是：`nums[slowIndex++] = nums[fastIndex]`每次循环 fastindex 一定会+1，而 slowindex 只有在不匹配时才会++，所以 slow 指针一定不会追上 fast，代码如下：

```c++
class Solution {
public:
    int removeElement(vector<int>& nums, int val) {
        int slowIndex = 0;
        for (int fastIndex = 0; fastIndex < nums.size(); fastIndex++) {
            if (val != nums[fastIndex]) {
                nums[slowIndex++] = nums[fastIndex];
            }
        }
        return slowIndex;
    }
};
```


[数组：977.有序数组的平方](https://github.com/youngyangyang04/leetcode-master/blob/master/problems/0977.有序数组的平方.md)

第一次遇到这个题的我解决思路是逐个乘方，然后 sort，如下：

```c++
class Solution {
public:
    vector<int> sortedSquares(vector<int>& nums) {
        for(int i = 0; i<nums.size(); i++){
            nums[i] = nums[i]*nums[i];
        }
        sort(nums.begin(),nums.end());
        return nums;
    }
};
```


但是该题的最佳题解也是用双指针法，具体的逻辑是那么数组平方的最大值就在数组的两端，不是最左边就是最右边，不可能是中间。此时可以考虑双指针法了，i指向起始位置，j指向终止位置,如下：

```c++
class Solution {
public:
    vector<int> sortedSquares(vector<int>& nums) {
        int i = 0 ;
        int j = nums.size() - 1 ;
        int k = nums.size() - 1 ;
        vector<int> result(nums.size(),0);//注意要赋初值，否则只能 push_back 输入,不能访问下标输入
        while(k>=0){
            if(nums[i]*nums[i] < nums[j]*nums[j]){
                result[k--] = nums[j]*nums[j];
                j--;
            }
            else{
                result[k--] = nums[i]*nums[i];
                i++;
            }
        }
        return result;
    }
};
```


##### 3.滑动窗口法：解决数组中和子数组性质相关的问题

[数组：209.长度最小的子数组](https://github.com/youngyangyang04/leetcode-master/blob/master/problems/0209.长度最小的子数组.md)

依旧起手暴力算法，刚看到题想出来的题解是：管他丫的直接两个 for，ps：然后现在力扣更新了数据，暴力已经过不了了

```c++
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int count = INT_MAX;
        for(int i = 0;i<nums.size();i++){
            if(nums[i] < target){
            int sum = 0;
            for(int j = i;j<nums.size();j++){
                sum = sum + nums[j];
                if((sum >= target)&&((j-i+1)<count)){
                    count = j-i+1;
                    break;
                }
            }
            }
            else return 1;
        }
        return count == INT32_MAX ? 0 : count;
    }
};
```


该问题是典型的考察数组子数组的性质（这个题是子数组的和）的问题，可以通过滑动窗口来实现，一个窗口边界在左，一个在右，满足条件之前移动右边界，满足后移动左边界，每次满足记录最短子数组长度，最后取最小值返回；(right 是一直往右走不回头的，每次满足条件后，移动 left 直至不满足，然后重新移动 right)

```c++
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int left = 0;
        int right = 0;
        int sum = 0;
        int length = INT_MAX;
        for(right = 0;right<nums.size();right++){
            sum = sum + nums[right];
            while(sum >= target){
                length = min((right -left + 1),length);
                sum -= nums[left];
                left++;
            }
        }
        return length==INT_MAX? 0 : length;
    }
};
```


##### 4.前缀和

[题目链接](https://kamacoder.com/problempage.php?pid=1070)

最直观的想法就是给一个区间，然后 把这个区间的和都累加一遍不就得了，是一道简单不能再简单的题目。但提交时会发现超时了，我们可以把每次计算和的这个循环的过程变成简单的单次减法，只需要一次循环计算前缀和，就可以节省大量时间；（该题是 ACM 模式，自己写输入输出和宏）

```c++
#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n, a, b;
    cin >> n;
    vector<int> vec(n);
    vector<int> p(n);
    int presum = 0;
    for (int i = 0; i < n; i++) {
        cin >> vec[i];
        presum += vec[i];
        p[i] = presum;
    }

    while (cin >> a >> b) {
        int sum;
        if (a == 0) sum = p[b];
        else sum = p[b] - p[a - 1];
        cout << sum << endl;
    }
}

```


二维的前缀和思想是一样的，例题如下

[题目链接](https://kamacoder.com/problempage.php?pid=1044)



##### 5.螺旋数组

这个题没有特别的技巧，唯一要注意的是区间的开闭要一致，每次循环要保持左右边界条件的一致性，防止每种情况都要单独讨论。[力扣题目链接](https://leetcode.cn/problems/spiral-matrix-ii/)

```c++
class Solution {
public:
    vector<vector<int>> generateMatrix(int n) {
        vector<vector<int>> res(n,vector<int>(n,1));//这里的临时对象的用法需要注意，定义二维 vector
        int loop = n/2;//定义循环圈数，3 维循环一次，4 维循环赋值两次，5 维循环赋值 2 次......
        int count = 1;//初始化顺序变量
        for(int i = 0; i<loop ; i++){
            for(int top = i; top < n - 1 - i; top++){
                res[i][top] = count++;
            }
            for(int right = i; right < n - 1 - i;right++){
                res[right][n-1-i] = count++;
            }
            for(int bottom = n - 1 - i; bottom > i;bottom--){
                res[n-1-i][bottom] = count++;
            }
            for(int left = n - 1 - i; left > i;left--){
                res[left][i] = count++;
            }
        }
        if (n % 2 != 0)res[loop][loop] = count;
        return res;
    }
```


#### 5th, Aug（链表）

第一点首先要想一下链表如何定义，再刷leetcode实收默认定义好了容易忽略这一点；

```c++
struct ListNode{
  int val; //数据域
  ListNode *next;//指针域
  ListNode(int x):val(x),next(NULL) {}//用冒号语法定义构造函数，方便给初始化的节点赋初值
}
```


这里如果不使用自己的构造函数，默认的构造函数不能直接在声明定义的时候赋初值，会麻烦一些；

基本的链表操作包括：删除节点，增加节点等需要熟练掌握，属于链表类题目的基本功



##### 1.移除链表元素

要注意几个容易忽略的点：释放被删除节点的空间（py 和 java 不需要但是 cpp 要释放）；如何申请一个新的节点（new）；这是增加头节点的方法，否则要分类去讨论是否是头节点有些麻烦，增加的头节点也需要释放！

[力扣题目链接](https://leetcode.cn/problems/remove-linked-list-elements/)

```c++
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* removeElements(ListNode* head, int val) {
        ListNode* headnode = new ListNode(0,head);
        ListNode* cur;
        cur = headnode;
        while (cur->next != NULL){
            if(cur->next->val == val){
                ListNode *temp = cur->next;
                cur->next = cur->next->next;
                delete temp;
            }
            else{
                cur = cur->next;
            }
        }
        head = headnode->next;
        delete headnode;
        return head;
    }
};
```




##### 2.反转单链表

[力扣题目链接](https://leetcode.cn/problems/reverse-linked-list/)

```c++
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* pre = NULL;
        ListNode* cur = head;
        while (cur){
            ListNode* temp = cur -> next;
            cur -> next = pre;
            pre = cur;
            cur = temp;
        }
        return pre;
    }
};
```




##### 3.两两交换链表中的节点

[力扣题目链接](https://leetcode.cn/problems/swap-nodes-in-pairs/)

交换相邻两个元素，**一定要画图，不画图，操作多个指针很容易乱，而且要操作的先后顺序**

分清楚步骤的顺序，安排好之后考虑极限情况；

```c++
class Solution {
public:
    ListNode* swapPairs(ListNode* head) {
        ListNode* dummyhead = new ListNode(0,head);
        ListNode* cur = dummyhead;
        ListNode* temp1;
        ListNode* temp2;
        while(cur->next != nullptr && cur->next->next != nullptr){
            temp1 = cur->next;
            cur->next = cur->next->next;
            temp2 = cur->next->next;
            cur->next->next = temp1;
            temp1 ->next = temp2;
            cur = cur->next->next;
        }
        return dummyhead->next;
    }
};
```


##### 4.删除链表中倒数第N个节点

双指针的经典应用，如果要删除倒数第n个节点，让fast移动n步，然后让fast和slow同时移动，直到fast指向链表末尾。删掉slow所指向的节点就可以了。

细节上这个题第一次遇到想到的是讨论头节点，虽然感觉可以增加一个新的都节点来规避讨论，但还是懒了一下，第一次力扣代码如下（讨论头节点版）

```c++
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode* pre = head;
        ListNode* back = head;
        ListNode* temp;
        for ( int i = 1;i < n; i++){
            back = back->next;//back 往后找 n-1 次，这样当 pre 和 back 同时移动时，当 back到边缘时，pre 就是要删除节点
        }
        while(back->next != nullptr){
            temp = pre;//只有不是头节点的时候才会进来这个循环，给 pre 的前一个节点做一个 temp 存储，方便后续删除 pre；
            pre = pre -> next;
            back = back -> next;
        }
        //分类讨论是否是头节点
        if(pre == head){
            head = head->next;//直接删掉头节点
        }
        else{
            temp->next = temp->next->next;
            delete(pre);//释放被删除的节点的内存
        }
        return head;
    }
};
```


在代码随想录里这一个提的解法是使用虚拟头结点，代码如下：

```c++
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode* dummyHead = new ListNode(0);
        dummyHead->next = head;
        ListNode* slow = dummyHead;
        ListNode* fast = dummyHead;
        while(n-- && fast != NULL) {
            fast = fast->next;
        }
        fast = fast->next; // fast再提前走一步，因为需要让slow指向删除节点的上一个节点
        while (fast != NULL) {
            fast = fast->next;
            slow = slow->next;
        }
        slow->next = slow->next->next; 
        
        // ListNode *tmp = slow->next;  C++释放内存的逻辑
        // slow->next = tmp->next;
        // delete tmp;
        
        return dummyHead->next;
    }
};
```


##### 5.环形链表（判断是否有环，给出入环的位置）

[力扣题目链接](https://leetcode.cn/problems/linked-list-cycle-ii/)

题意： 给定一个链表，返回链表开始入环的第一个节点。 如果链表无环，则返回 null。

为了表示给定链表中的环，使用整数 pos 来表示链表尾连接到链表中的位置（索引从 0 开始）。 如果 pos 是 -1，则在该链表中没有环。

**说明**：不允许修改给定的链表。

可以使用快慢指针法，分别定义 fast 和 slow 指针，从头结点出发，fast指针每次移动两个节点，slow指针每次移动一个节点，如果 fast 和 slow指针在途中相遇 ，说明这个链表有环。

这里是一个数学问题，要明确以下几点：

- 相遇一定在环内：反证即可，在单链上快慢指针是不可能相遇的；

- 如果有环的话一定可以相遇，很好理解，证明可以把 slow 作为参考系，如果有环，一定在环内相遇，slow 不变，fast 每次跳变 1 个节点，一定可以在环内找到 slow；

- 数学关系推导见下图：（代码随想录整理）

  ![image-20260806150347591](/media/b7c7ae31d878fc2a.webp)

那么相遇时： slow指针走过的节点数为: `x + y`， fast指针走过的节点数：` x + y + n (y + z)`，n为fast指针在环内走了n圈才遇到slow指针， （y+z）为 一圈内节点的个数A。

因为fast指针是一步走两个节点，slow指针一步走一个节点， 所以 fast指针走过的节点数 = slow指针走过的节点数 * 2：

```
(x + y) * 2 = x + y + n (y + z)
```


两边消掉一个（x+y）: `x + y  = n (y + z) `

因为要找环形的入口，那么要求的是x，因为x表示 头结点到 环形入口节点的的距离。

所以要求x ，将x单独放在左面：`x = n (y + z) - y` ,

再从n(y+z)中提出一个 （y+z）来，整理公式之后为如下公式：`x = (n - 1) (y + z) + z  ` 注意这里n一定是大于等于1的，因为 fast指针至少要多走一圈才能相遇slow指针。

这个公式说明什么呢？

先拿n为1的情况来举例，意味着fast指针在环形里转了一圈之后，就遇到了 slow指针了。

当 n为1的时候，公式就化解为 `x = z`，

这就意味着，**从头结点出发一个指针，从相遇节点 也出发一个指针，这两个指针每次只走一个节点， 那么当这两个指针相遇的时候就是 环形入口的节点**。

```c++
class Solution {
public:
    ListNode *detectCycle(ListNode *head) {
        ListNode *fast = head;
        ListNode *slow = head;
        if(head == nullptr)return nullptr;
        while(fast != nullptr && fast->next != nullptr && slow != nullptr){
            fast = fast->next->next;
            slow = slow->next;
            if(slow == fast){
                ListNode *index1 = head;
                ListNode *index2 = slow;
                while(index1 != index2){
                    index1 = index1->next;
                    index2 = index2->next;
                }
                return index1;//index1 和 index2 相遇的位置就是环的节点
            }
        }
        return nullptr;
    }
};
```




#### 6th, Aug（哈希表散列表）

##### 1.有效的字母异位词

给定两个字符串 s 和 t ，编写一个函数来判断 t 是否是 s 的字母异位词。

示例 1: 输入: s = "anagram", t = "nagaram" 输出: true

示例 2: 输入: s = "rat", t = "car" 输出: false

**说明:** 你可以假设字符串只包含小写字母。

[力扣题目链接](https://leetcode.cn/problems/valid-anagram/)

此题比较简单，通过数组来构造哈希表，**只需要将 s[i] - ‘a’ 所在的元素做+1 操作即可，并不需要记住字符a的ASCII，只要求出一个相对数值就可以了。** 这样就将字符串s中字符出现的次数，统计出来了。代码如下，看代码即可理解：

```c++
class Solution {
public:
    bool isAnagram(string s, string t) {
        int record[26] = {0};
        if(s.size() != t.size())return  0;//长度不一样直接返回 false
        for(int i = 0;i < s.size(); i++){
                record[s[i] - 'a']++;
        }
        for(int j = 0;j < t.size(); j++){
                record[t[j] - 'a']--;
        }
        for(int k = 0; k<26; k++){
            if(record[k] != 0)return 0;//如果有没被消掉的数，那说明一定不是同构的
        }
        return 1;    
    }
};
```


##### 2.查找常用字符

[力扣题目链接](https://leetcode.cn/problems/find-common-characters/)

给你一个字符串数组 words ，请你找出所有在 words 的每个字符串中都出现的共用字符（ 包括重复字符），并以数组形式返回。你可以按 任意顺序 返回答案。

示例 1：输入：words = ["bella","label","roller"] 输出：["e","l","l"]

示例 2：输入：words = ["cool","lock","cook"] 输出：["c","o"]

看到这个题第一想法还是用数组构建哈希表，原理如下

![image-20260806163031719](/media/50fde077446a67d9.webp)

想法很朴素实现的时候遇到一些困难，还是对 stl 的一些基础容器构造函数不熟悉导致；

- 第一个错误，由于这里给出多少个字符串是不定的，我就想根据这个 `vetor.size()`去定义数组，这是经典错误：使用变量定义数组 （VLA），这在标准 C++11 里是不允许的，想使用变长数组的话可以采用 vector容器。
- 第二个错误：vector和 string 的容器的定义规则：要熟悉容器的构造函数：**vector**：`(个数)` 或 `(个数, 值)` 或 `{值1, 值2, ...}`；**string**：`(个数, 字符)` 或 `("字面量")` 或 `(其他string, 起点, 长度)`

```c++
// 最常见用法
vector<int> v1;                      // 空
vector<int> v2(10);                  // 10个0
vector<int> v3(10, 5);              // 10个5
vector<int> v4 = {1, 2, 3, 4, 5};  // 初始化列表
vector<int> v5(v4);                 // 拷贝

// 二维数组
vector<vector<int>> mat(3, vector<int>(4, 0));  // 3行4列，全0
vector<vector<int>> mat2 = {{1,2}, {3,4,5}};    // 不规则二维
```


```c++
string s1;                       // ""
string s2("hello");              // "hello"
string s3(5, 'x');              // "xxxxx"
string s4(s2);                  // "hello"
string s5(s2, 1, 3);            // "ell"（从下标1取3个）
string s6 = "world";            // "world"

// 单个字符转 string 的技巧
char c = 'z';
string s7(1, c);                // "z"
// 等价于：
string s8 = string(1, 'a' + 5); // "f"
```


第一遍的代码如下，后续发现题解有一种更省空间的做法：

```c++
class Solution {
public:
    vector<string> commonChars(vector<string>& words) {
        int size = words.size();
        vector<vector<int>> hash(size,vector<int>(26,0));
        //每出现一次就+1
        for(int i = 0; i<words.size(); i++){
            for(int j = 0; j<words[i].size(); j++){
                hash[i][words[i][j] - 'a']++;
            }
        }
        int min = INT_MAX;
        int hashmin[26];
        //取每一列的最小值
        for(int m = 0; m<26; m++){
            for(int k = 0; k<words.size(); k++){
                if(hash[k][m]<min)
                min = hash[k][m];
            }
            hashmin[m] = min;
            min = INT_MAX;
        }
        vector<string> result;
        for(int n = 0; n<26; n++){
            while(hashmin[n] != 0){
                result.push_back(string(1,'a' + n));
                hashmin[n]--;
            }
        }
        return result;
    }
};
```


题解答题思路和以上代码一样 ，但是在取最小值的时候用了 memset 内存操作函数：

```c++
int hashOtherStr[26] = {0}; // 统计除第一个字符串外字符的出现频率
for (int i = 1; i < A.size(); i++) {
    memset(hashOtherStr, 0, 26 * sizeof(int));
    for (int j = 0; j < A[i].size(); j++) {
        hashOtherStr[A[i][j] - 'a']++;
    }
    // 这是关键所在
    for (int k = 0; k < 26; k++) { // 更新hash，保证hash里统计26个字符在所有字符串里出现的最小次数
        hash[k] = min(hash[k], hashOtherStr[k]);
    }
}
```


`void* memset(void* ptr, int value, size_t num);`

`ptr`：指向要填充的内存区域的指针；`value`：要设置的值（虽然是 int 类型，但实际只取低 8 位，即 0-255）；`num`：要设置的字节数

最常见用途就是将数组清零：

```c++
int arr[100];
memset(arr, 0, sizeof(arr));  // 将所有字节设为 0，即所有元素变为 0
```


注意：不要用 memset 赋非零值，核心原因在于 **`memset` 是按字节操作的，而 `int` 是多字节类型**。

```c++
int arr[5];
memset(arr, 1, sizeof(arr));  // 想把所有元素设为 1

// 实际发生了什么？
// 内存中每个字节都被写成了 0x01
// 一个 int 占 4 字节，所以每个 int 在内存中是：
// 0x01 0x01 0x01 0x01
// 作为一个整体 int 解读时，这个值是 0x01010101 = 16843009
// 根本不是 1！
```


只有是 0 的时候才能赋值，不管怎么组合都是 0；

##### 3.两个数组的交集

[力扣题目链接](https://leetcode.cn/problems/intersection-of-two-arrays/)

这道题目主要要学会使用一种哈希数据结构：unordered_set，这个数据结构可以解决很多类似的问题。注意题目特意说明：**输出结果中的每个元素一定是唯一的，也就是说输出的结果的去重的， 同时可以不考虑输出结果的顺序**

这道题用暴力的解法时间复杂度是O(n^2)，思路很简单不再赘述；要注意，**使用数组来做哈希的题目，是因为题目都限制了数值的大小。**而这道题目没有限制数值的大小，就无法使用数组来做哈希表了。**而且如果哈希值比较少、特别分散、跨度非常大，使用数组就造成空间的极大浪费。**

std::unordered_set的底层实现是哈希表，并不需要对数据进行排序，而且还不要让数据重复，所以选择unordered_set

```c++
class Solution {
public:
    vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
        unordered_set<int> result_set; // 存放结果，之所以用set是为了给结果集去重
        unordered_set<int> nums_set(nums1.begin(), nums1.end());
        for (int num : nums2) {//这种便利搜索的方法也可以学习记忆一下
            // 发现nums2的元素 在nums_set里又出现过
            if (nums_set.find(num) != nums_set.end()) {
                result_set.insert(num);
            }
        }
        return vector<int>(result_set.begin(), result_set.end());
    }
};
```


##### 4.快乐数

[力扣题目链接](https://leetcode.cn/problems/happy-number/)

编写一个算法来判断一个数 n 是不是快乐数。

「快乐数」定义为：对于一个正整数，每一次将该数替换为它每个位置上的数字的平方和，然后重复这个过程直到这个数变为 1，也可能是 无限循环 但始终变不到 1。如果 可以变为 1，那么这个数就是快乐数。

如果 n 是快乐数就返回 True ；不是，则返回 False 。

**示例：**

输入：19
输出：true
解释：
1^2 + 9^2 = 82
8^2 + 2^2 = 68
6^2 + 8^2 = 100
1^2 + 0^2 + 0^2 = 1

题目中说了会 **无限循环**，那么也就是说**求和的过程中，sum会重复出现。

**当我们遇到了要快速判断一个元素是否出现集合里的时候，就要考虑哈希法了。**

所以这道题目使用哈希法，来判断这个sum是否重复出现，如果重复了就是return false， 否则一直找到sum为1为止。

判断sum是否重复出现就可以使用unordered_set。

```c++
class Solution {
public:
    int squareSum(int n){
        int sum = 0;
        int digit = 0;
        while(n>0){
            digit = n % 10;
            sum += digit * digit;
            n = n/10;
        }
        return sum;
    }
    bool isHappy(int n) {
        unordered_set<int> existednum;
        existednum.insert(n);
        int num = squareSum(n);
        while(num != 1){
            if(existednum.find(num) != existednum.end())return false;
            existednum.insert(num);
            num = squareSum(num);
        }
        return true;
    }
};
```


##### 5.两数之和

[力扣题目链接](https://leetcode.cn/problems/two-sum/)

>  给定一个整数数组 nums 和一个目标值 target，请你在该数组中找出和为目标值的那 两个 整数，并返回他们的数组下标。你可以假设每种输入只会对应一个答案。但是，数组中同一个元素不能使用两遍。

>  **示例:**给定 nums = [2, 7, 11, 15], target = 9,因为 nums[0] + nums[1] = 2 + 7 = 9,所以返回 [0, 1]

这题最直接的想法应该就是两个 for 暴力算，时间复杂度 o(n2)，这里我们借助哈希表来对它进行优化，并学习一下 map 容器的用法；

```c++
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map <int,int> map;
        for(int i = 0; i<nums.size(); i++){
            if(map.find(target - nums[i]) != map.end()){
                auto x = map.find(target - nums[i]);
                return {x->second, i};//花括号构造语法，根据返回值的要求构造对应的数据类型，这里是 vector
            }
            map.insert({nums[i],i});
        }
        return {};
    }
};
```


###### 补充：哈希表构造两种封装容器的总结

此题补充总结两个用哈希表构造的 c++封装容器`unordered_map` 和 `unordered_set`

**unordered_set 核心接口**：

```cpp
#include <unordered_set>
  using namespace std;
  int main()
  {
  unordered_set<int> us;
    // 插入（返回pair<iterator, bool>，bool标记是否插入成功）
      us.insert(10);
      us.insert({ 20, 30, 40 });
      // 查找（返回迭代器，未找到返回end()）
      auto it = us.find(20);
      if (it != us.end())
      {
      // 找到处理  
      }
      // 删除（按key删除，返回删除个数）
      us.erase(30);
      // 其他常用接口
      us.size();       // 元素个数
      us.empty();      // 是否为空
      us.clear();      // 清空容器
      }
```


**unordered_map 核心接口：**

```cpp
#include <unordered_map>
  using namespace std;
  int main()
  {
  unordered_map<string, int> um;
    // 插入
    um.insert({ "sort", 1 });
    um.insert(make_pair("left", 2));
    // []运算符（插入+访问/修改，最常用）
    um["right"] = 3;  // 插入
    um["left"] = 22;  // 修改
    // 查找
    auto it = um.find("sort");
    if (it != um.end()) { cout << it->first << ":" << it->second << endl; }
      // 删除
      um.erase("right");
      }
```




今天先到这里，主要今天摸鱼摸了好久X_X。。。。明天把剩下的四道题写完，总结一下容器的用法和哈希表解题的关键与核心，然后开始做字符串的题目，瓦达西笨蛋戴斯^_^。

##### 6.三数之和

这个题真是给我吓哭了，一道题做了一个小时没 ac....看了题解还理解半天...看起来简单但做起来细节很多，关键难点在于去重

[力扣题目链接](https://leetcode.cn/problems/3sum/)

给你一个包含 n 个整数的数组 nums，判断 nums 中是否存在三个元素 a，b，c ，使得 a + b + c = 0 ？请你找出所有满足条件且不重复的三元组。

**注意：** 答案中不可以包含重复的三元组。

示例：

给定数组 nums = [-1, 0, 1, 2, -1, -4]，

满足要求的三元组集合为： [ [-1, 0, 1], [-1, -1, 2] ]

啥也不说了先给代码：

```c++
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        vector<vector<int>> result;
        sort(nums.begin(), nums.end());
        // 找出a + b + c = 0
        // a = nums[i], b = nums[left], c = nums[right]
        for (int i = 0; i < nums.size(); i++) {
            // 排序之后如果第一个元素已经大于零，那么无论如何组合都不可能凑成三元组，直接返回结果就可以了
            if (nums[i] > 0) {
                return result;
            }
            // 错误去重a方法，将会漏掉-1,-1,2 这种情况
            /*
            if (nums[i] == nums[i + 1]) {
                continue;
            }
            */
            // 正确去重a方法
            if (i > 0 && nums[i] == nums[i - 1]) {
                continue;
            }
            int left = i + 1;
            int right = nums.size() - 1;
            while (right > left) {
// 去重复逻辑如果放在这里，0，0，0 的情况，可能直接导致 right<=left 了，从而漏掉了 0,0,0 这种三元组
    /*
    while (right > left && nums[right] == nums[right - 1]) right--;
    while (right > left && nums[left] == nums[left + 1]) left++;
    */
                if (nums[i] + nums[left] + nums[right] > 0) right--;
                else if (nums[i] + nums[left] + nums[right] < 0) left++;
                else {
                    result.push_back(vector<int>{nums[i], nums[left], nums[right]});
                    // 去重逻辑应该放在找到一个三元组之后，对b 和 c去重
                    while (right > left && nums[right] == nums[right - 1]) right--;
                    while (right > left && nums[left] == nums[left + 1]) left++;

                    // 找到答案时，双指针同时收缩
                    right--;
                    left++;
                }
            }

        }
        return result;
    }
};
```


这个题第一个困住我的点是一直想用哈希，但是发现好像哈希也是得循环两次找，然后去重的逻辑也很复杂，时间复杂度也不够好；第二个难点是：去重 a，b，c 三个数每一个的逻辑，怎么去重，去重代码的位置放到哪里；

双指针法解决这个问题还是很巧妙的，以目前的水平很难想到，可以先记忆起来，后面遇到再强化；



这里去重的理解还要补充一下：

我们基本的原则是发现目标之后再进行去重，对于 bc 的去重都是符合这样的理解的；对于a 的去重，我刚开始想的是`if (nums[i] == nums[i + 1])  continue;`，但是该方法属于给 a 提前去掉了，因为此时还没有任何判断能说明重复，仅仅是 a 会重复而已，这样去重会导致漏掉`-1,-1,2` 这种情况，所以我们换成`if (i > 0 && nums[i] == nums[i - 1])`我觉得非常巧妙，此时为什么一定可以判断重呢，因为在 `nums[i-1]`的时候已经判断过一轮了，当`nums[i] == nums[i - 1]`时，再判断的情况一点和刚才是一样的，不用是否有匹配的情况，都是一样的，所以可以直接去掉；

可以用下一题四数之和来练习一下双指针法解决这类和的问题   >_<

##### 7.四数之和

[力扣题目链接](https://leetcode.cn/problems/4sum/)

这个四数之和和三数之和的思路是一样的；只不过多嵌套了一个for 循环和一个去重逻辑，这次写就轻松不少，不管是几个数字的和都可以用这个思路来解决；可以把这个解题套路先记起来，用的过程中慢慢理清楚；代码如下：

```c++
class Solution {
public:
    vector<vector<int>> fourSum(vector<int>& nums, int target) {
        vector<vector<int>> result;
        sort(nums.begin(),nums.end());
        int i,j,left,right;
        int n = nums.size();
        for(i = 0; i < n - 3; i++){
            if(i > 0 && nums[i] == nums[i-1]){
                continue;
            }
            for(j = i + 1; j < n - 2; j++){
                if(j > i + 1 && nums[j] == nums[j-1]){
                    continue;
                }
                left = j + 1;right = n - 1;
                while(left < right){
                    long sum = (long)nums[i] + nums[j] + nums[left] + nums[right];
                    if(sum > target)
                    right--;
                    else if(sum < target)
                    left++;
                    else{
                        result.push_back({nums[i],nums[j],nums[left],nums[right]});
                        while(right > left && nums[left] == nums[left+1])left++;
                        while(right > left && nums[right] == nums[right-1])right--;
                        left++;right--;
                    }
                }
            }
        }
        return result;
    }
};
```




##### 8.四数相加

[力扣题目链接](https://leetcode.cn/problems/4sum-ii/)



本题乍眼一看好像和[0015.三数之和](https://programmercarl.com/0015.三数之和.html)，[0018.四数之和](https://programmercarl.com/0018.四数之和.html)差不多，其实差很多。

**本题是使用哈希法的经典题目，而[0015.三数之和](https://programmercarl.com/0015.三数之和.html)，[0018.四数之和](https://programmercarl.com/0018.四数之和.html)并不合适使用哈希法**，因为三数之和和四数之和这两道题目使用哈希法在不超时的情况下做到对结果去重是很困难的，很有多细节需要处理。

**而这道题目是四个独立的数组，只要找到A[i] + B[j] + C[k] + D[l] = 0就可以，不用考虑有重复的四个元素相加等于0的情况，所以相对于题目18. 四数之和，题目15.三数之和，还是简单了不少！**

本题解题步骤：

1. 首先定义 一个unordered_map，key放a和b两数之和，value 放a和b两数之和出现的次数。
2. 遍历大A和大B数组，统计两个数组元素之和，和出现的次数，放到map中。
3. 定义int变量count，用来统计 a+b+c+d = 0 出现的次数。
4. 再遍历大C和大D数组，找到如果 0-(c+d) 在map中出现过的话，就用count把map中key对应的value也就是出现次数统计出来。
5. 最后返回统计值 count 就可以了

```c++
class Solution {
public:
    int fourSumCount(vector<int>& nums1, vector<int>& nums2, vector<int>& nums3, vector<int>& nums4) {
        unordered_map<int, int> umap; //key:a+b的数值，value:a+b数值出现的次数
        // 遍历大A和大B数组，统计两个数组元素之和，和出现的次数，放到map中
        for (int a : nums1) {
            for (int b : nums2) {
                umap[a + b]++;
            }
        }
        int count = 0; // 统计a+b+c+d = 0 出现的次数
        // 再遍历大C和大D数组，找到如果 0-(c+d) 在map中出现过的话，就把map中key对应的value也就是出现次数统计出来。
        for (int c : nums3) {
            for (int d : nums4) {
                if (umap.find(0 - (c + d)) != umap.end()) {
                    count += umap[0 - (c + d)];
                }
            }
        }
        return count;
    }
};

```




这题直接 On 4 方秒了，兄弟们跟上我的节奏

嵌套很多层的循环要看看能不能用 map 哈希表来拆开，这样就能降低一大半的运行时间
